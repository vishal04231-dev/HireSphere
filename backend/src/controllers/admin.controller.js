import User from '../models/User.model.js';
import Company from '../models/Company.model.js';
import Job from '../models/Job.model.js';
import Application, { APPLICATION_STATUSES } from '../models/Application.model.js';
import Report from '../models/Report.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createAndEmitNotification } from '../services/notification.service.js';

/**
 * GET /api/admin/analytics
 * Platform-wide aggregation pipelines for Admin Control Center.
 */
export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const [userAgg, companyAgg, jobAgg, appAgg, openReportsCount] = await Promise.all([
    User.aggregate([
      {
        $facet: {
          byRole: [{ $group: { _id: '$role', count: { $sum: 1 } } }],
          activeStatus: [{ $group: { _id: '$isActive', count: { $sum: 1 } } }],
          total: [{ $count: 'count' }],
        },
      },
    ]),
    Company.aggregate([
      { $group: { _id: '$verificationStatus', count: { $sum: 1 } } },
    ]),
    Job.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Application.aggregate([
      {
        $facet: {
          byStage: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          total: [{ $count: 'count' }],
          avgSkillMatch: [{ $group: { _id: null, avg: { $avg: '$skillMatch.percentage' } } }],
        },
      },
    ]),
    Report.countDocuments({ status: 'open' }),
  ]);

  const toMap = (arr = []) =>
    arr.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

  const userStats = userAgg[0] || {};
  const roleCounts = toMap(userStats.byRole);
  const companyCounts = toMap(companyAgg);
  const jobCounts = toMap(jobAgg);
  const appStats = appAgg[0] || {};
  const stageCounts = toMap(appStats.byStage);

  const totalApplications = appStats.total?.[0]?.count || 0;
  const selectedCount = stageCounts.Selected || 0;
  const conversionRate =
    totalApplications > 0 ? Number(((selectedCount / totalApplications) * 100).toFixed(1)) : 0;

  const funnel = APPLICATION_STATUSES.map((stage) => ({
    stage,
    count: stageCounts[stage] || 0,
  }));

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        users: {
          total: userStats.total?.[0]?.count || 0,
          candidates: roleCounts.candidate || 0,
          recruiters: roleCounts.recruiter || 0,
          admins: roleCounts.admin || 0,
        },
        companies: {
          pending: companyCounts.pending || 0,
          approved: companyCounts.approved || 0,
          rejected: companyCounts.rejected || 0,
          total:
            (companyCounts.pending || 0) +
            (companyCounts.approved || 0) +
            (companyCounts.rejected || 0),
        },
        jobs: {
          open: jobCounts.open || 0,
          closed: jobCounts.closed || 0,
          expired: jobCounts.expired || 0,
          total: (jobCounts.open || 0) + (jobCounts.closed || 0) + (jobCounts.expired || 0),
        },
        applications: {
          total: totalApplications,
          conversionRate,
          avgSkillMatch: Math.round(appStats.avgSkillMatch?.[0]?.avg || 0),
          funnel,
        },
        openReportsCount,
      },
      'Admin analytics fetched'
    )
  );
});

/**
 * GET /api/admin/companies
 */
export const getAdminCompanies = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['pending', 'approved', 'rejected'].includes(status)) {
    filter.verificationStatus = status;
  }

  const companies = await Company.find(filter)
    .populate('owner', 'name email isActive')
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, companies, 'Companies fetched'));
});

/**
 * PATCH /api/admin/companies/:id/verify
 */
export const verifyCompany = asyncHandler(async (req, res) => {
  const { verificationStatus, rejectionReason = '' } = req.body;

  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  company.verificationStatus = verificationStatus;
  company.rejectionReason = verificationStatus === 'rejected' ? rejectionReason : '';
  await company.save();

  await createAndEmitNotification({
    recipient: company.owner,
    type: 'COMPANY_VERIFIED',
    title:
      verificationStatus === 'approved'
        ? 'Company Verified!'
        : 'Company Verification Rejected',
    message:
      verificationStatus === 'approved'
        ? `${company.name} has been approved. You can now publish job postings.`
        : `${company.name} verification was rejected: ${rejectionReason}`,
    link: '/recruiter/company',
  });

  return res.status(200).json(new ApiResponse(200, company, `Company ${verificationStatus}`));
});

/**
 * GET /api/admin/users
 */
export const getAdminUsers = asyncHandler(async (req, res) => {
  const { search = '', role, page = 1, limit = 20 } = req.query;

  const filter = {};
  if (role && ['candidate', 'recruiter', 'admin'].includes(role)) {
    filter.role = role;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 20));
  const skip = (pageNum - 1) * limitNum;

  const [users, total] = await Promise.all([
    User.find(filter).select('-password').sort({ createdAt: -1 }).skip(skip).limit(limitNum),
    User.countDocuments(filter),
  ]);

  return res.status(200).json(
    new ApiResponse(200, users, 'Users fetched', {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    })
  );
});

/**
 * PATCH /api/admin/users/:id/status
 */
export const toggleUserStatus = asyncHandler(async (req, res) => {
  if (req.params.id === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot suspend or deactivate your own admin account');
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { isActive: req.body.isActive },
    { new: true }
  ).select('-password');

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        user,
        `User account ${user.isActive ? 'activated' : 'suspended'} successfully`
      )
    );
});

/**
 * GET /api/admin/reports
 */
export const getAdminReports = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = {};
  if (status && ['open', 'resolved', 'dismissed'].includes(status)) {
    filter.status = status;
  }

  const reports = await Report.find(filter)
    .populate('reporter', 'name email role')
    .populate('targetId')
    .populate('resolvedBy', 'name email')
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, reports, 'Reports fetched'));
});

/**
 * PATCH /api/admin/reports/:id
 * Resolve or dismiss a report, optionally closing the reported job or suspending the reported user.
 */
export const resolveReport = asyncHandler(async (req, res) => {
  const { status, resolutionNote = '', action } = req.body;

  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new ApiError(404, 'Report not found');
  }

  report.status = status;
  report.resolvedBy = req.user._id;
  report.resolutionNote = resolutionNote;
  await report.save();

  if (status === 'resolved' && action === 'closeJob' && report.targetType === 'Job') {
    await Job.findByIdAndUpdate(report.targetId, { status: 'closed' });
  } else if (status === 'resolved' && action === 'suspendUser' && report.targetType === 'User') {
    if (report.targetId.toString() !== req.user._id.toString()) {
      await User.findByIdAndUpdate(report.targetId, { isActive: false });
    }
  }

  await createAndEmitNotification({
    recipient: report.reporter,
    type: 'REPORT_RESOLVED',
    title: `Report ${status}`,
    message: `Your ${report.targetType.toLowerCase()} report has been marked as ${status}.`,
    link: '/',
  });

  return res.status(200).json(new ApiResponse(200, report, `Report marked as ${status}`));
});
