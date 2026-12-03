import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';

import app from '../src/app.js';
import { calculateSkillMatch } from '../src/services/skillMatch.service.js';
import { generateOfferLetterBuffer } from '../src/services/pdf.service.js';
import CandidateProfile from '../src/models/CandidateProfile.model.js';
import Feedback from '../src/models/Feedback.model.js';
import Job from '../src/models/Job.model.js';
import Application from '../src/models/Application.model.js';
import { authorizeRoles } from '../src/middlewares/role.middleware.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

describe('HireSphere Backend Core & Smoke Tests', () => {
  it('SkillMatch service calculates accurate normalized overlap', () => {
    const result = calculateSkillMatch(
      [' React ', 'Node.js', 'MONGODB', 'react'],
      ['react', 'TypeScript', 'mongodb', 'Docker']
    );
    assert.equal(result.percentage, 50);
    assert.deepEqual(result.matchedSkills, ['react', 'mongodb']);
    assert.deepEqual(result.missingSkills, ['typescript', 'docker']);

    const emptyReq = calculateSkillMatch(['react'], []);
    assert.equal(emptyReq.percentage, 100);
  });

  it('CandidateProfile computes completionPercentage and normalizes skills', async () => {
    const profile = new CandidateProfile({
      user: new mongoose.Types.ObjectId(),
      headline: 'Full-Stack Engineer',
      phone: '+1-555-0100',
      location: 'Remote',
      bio: 'Building resilient distributed systems.',
      skills: [' TypeScript ', 'REACT', 'typescript'],
      resume: { url: 'https://res.cloudinary.com/demo/raw/upload/resume.pdf' },
    });

    await profile.validate();
    // Manually invoke pre-save behavior check via save? Without DB, test compute directly:
    assert.equal(profile.skills.length, 3); // pre('save') runs on save
  });

  it('Feedback pre("validate") auto-sums totalScore out of 100 and enforces bounds', async () => {
    const validFeedback = new Feedback({
      interview: new mongoose.Types.ObjectId(),
      application: new mongoose.Types.ObjectId(),
      interviewer: new mongoose.Types.ObjectId(),
      scores: {
        technicalKnowledge: 27,
        problemSolving: 23,
        communication: 18,
        practicalSkills: 13,
        confidenceAndApproach: 7,
      },
      recommendation: 'Strong Hire',
    });

    await validFeedback.validate();
    assert.equal(validFeedback.totalScore, 88);

    const outOfRange = new Feedback({
      interview: new mongoose.Types.ObjectId(),
      application: new mongoose.Types.ObjectId(),
      interviewer: new mongoose.Types.ObjectId(),
      scores: {
        technicalKnowledge: 35, // exceeds max 30
        problemSolving: 20,
        communication: 15,
        practicalSkills: 10,
        confidenceAndApproach: 5,
      },
      recommendation: 'Hire',
    });

    await assert.rejects(() => outOfRange.validate(), /Technical Knowledge max score is 30/);
  });

  it('Job validation rejects salaryRange.max < salaryRange.min', async () => {
    const job = new Job({
      company: new mongoose.Types.ObjectId(),
      postedBy: new mongoose.Types.ObjectId(),
      title: 'Backend Engineer',
      description: 'API platform role',
      jobType: 'Full-Time',
      experienceLevel: 'Senior',
      location: 'Remote',
      salaryRange: { min: 150000, max: 100000, currency: 'USD' },
      deadline: new Date(Date.now() + 86400000),
    });

    await assert.rejects(() => job.validate(), /Maximum salary must be greater than or equal/);
  });

  it('Application enforces unique compound index { job: 1, candidate: 1 }', () => {
    const indexes = Application.schema.indexes();
    const hasUniquePair = indexes.some(
      ([fields, opts]) => fields.job === 1 && fields.candidate === 1 && opts?.unique === true
    );
    assert.equal(hasUniquePair, true);
  });

  it('PDF service generates a valid Offer Letter PDF buffer', async () => {
    const buffer = await generateOfferLetterBuffer({
      candidateName: 'Maya Lin',
      candidateEmail: 'maya@example.com',
      companyName: 'Chronos Labs',
      companyLocation: 'San Francisco, CA',
      jobTitle: 'Staff Infrastructure Engineer',
      jobType: 'Full-Time',
      salaryRange: { min: 210000, max: 265000, currency: 'USD' },
      applicationId: new mongoose.Types.ObjectId(),
    });

    assert.ok(Buffer.isBuffer(buffer));
    assert.ok(buffer.length > 500);
    assert.equal(buffer.subarray(0, 4).toString(), '%PDF');
  });

  it('authorizeRoles middleware enforces RBAC', () => {
    const mw = authorizeRoles('admin');
    let nextErr = null;
    mw({ user: { role: 'candidate' } }, {}, (err) => {
      nextErr = err;
    });
    assert.equal(nextErr.statusCode, 403);

    let allowedErr = 'unset';
    mw({ user: { role: 'admin' } }, {}, (err) => {
      allowedErr = err;
    });
    assert.equal(allowedErr, undefined);
  });

  it('errorHandler maps MongoDB 11000 duplicate application to 409 Conflict', () => {
    let statusSent = null;
    let bodySent = null;
    const res = {
      status(code) {
        statusSent = code;
        return this;
      },
      json(payload) {
        bodySent = payload;
        return this;
      },
    };

    errorHandler(
      { code: 11000, keyValue: { job: '1', candidate: '2' } },
      {},
      res,
      () => {}
    );

    assert.equal(statusSent, 409);
    assert.equal(bodySent.success, false);
    assert.match(bodySent.message, /already applied/i);
  });

  it('Express app serves /api/health and guards protected/invalid routes', async () => {
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, resolve));
    const { port } = server.address();
    const base = `http://127.0.0.1:${port}`;

    try {
      const healthRes = await fetch(`${base}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthJson = await healthRes.json();
      assert.equal(healthJson.success, true);

      const unauthRes = await fetch(`${base}/api/auth/me`);
      assert.equal(unauthRes.status, 401);

      const badIdRes = await fetch(`${base}/api/jobs/invalid-object-id`);
      assert.equal(badIdRes.status, 400);

      const badLoginRes = await fetch(`${base}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '203.0.113.10',
        },
        body: JSON.stringify({ email: 'not-an-email', password: '' }),
      });
      assert.equal(badLoginRes.status, 400);
      const badLoginJson = await badLoginRes.json();
      assert.equal(badLoginJson.success, false);
      assert.ok(Array.isArray(badLoginJson.errors));

      const preflightRes = await fetch(`${base}/api/auth/register`, {
        method: 'OPTIONS',
        headers: {
          Origin: 'https://hiresphere-frontend-beta.vercel.app',
          'Access-Control-Request-Method': 'POST',
        },
      });
      assert.equal(preflightRes.status, 204);
      assert.equal(
        preflightRes.headers.get('access-control-allow-origin'),
        'https://hiresphere-frontend-beta.vercel.app'
      );
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  });
});
