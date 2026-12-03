import PDFDocument from 'pdfkit';

/**
 * Generates a branded HireSphere Offer Letter PDF as a Buffer.
 * Only invoked when application.status === "Selected".
 *
 * @param {object} details
 * @returns {Promise<Buffer>}
 */
export const generateOfferLetterBuffer = ({
  candidateName,
  candidateEmail,
  companyName,
  companyLocation,
  jobTitle,
  jobType,
  salaryRange,
  offerDate = new Date(),
  applicationId,
}) =>
  new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 56 });
      const chunks = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      const formattedDate = new Date(offerDate).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

      const currency = salaryRange?.currency || 'USD';
      const hasSalary = salaryRange && (salaryRange.min > 0 || salaryRange.max > 0);
      const compensationText = hasSalary
        ? `${currency} ${Number(salaryRange.min || 0).toLocaleString()} - ${Number(
            salaryRange.max || salaryRange.min || 0
          ).toLocaleString()} per annum`
        : 'As mutually agreed upon in final compensation discussions';

      // Branded Header Bar
      doc.rect(0, 0, doc.page.width, 86).fill('#3525CD');
      doc.fillColor('#FFFFFF').font('Helvetica-Bold').fontSize(22).text('HireSphere', 56, 28);
      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#DAD7FF')
        .text('Official Employment Offer Letter', 56, 55);

      doc
        .font('Helvetica')
        .fontSize(10)
        .fillColor('#FFFFFF')
        .text(`Ref: HS-${String(applicationId).slice(-8).toUpperCase()}`, 380, 34, {
          align: 'right',
          width: 159,
        });
      doc.text(formattedDate, 380, 50, { align: 'right', width: 159 });

      doc.moveDown(3.5);
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(18).text(companyName);
      if (companyLocation) {
        doc.font('Helvetica').fontSize(10.5).fillColor('#475569').text(companyLocation);
      }

      doc.moveDown(1.5);
      doc.strokeColor('#E2E8F0').lineWidth(1).moveTo(56, doc.y).lineTo(539, doc.y).stroke();
      doc.moveDown(1.5);

      // Recipient
      doc.fillColor('#0F172A').font('Helvetica-Bold').fontSize(12).text(`Dear ${candidateName},`);
      if (candidateEmail) {
        doc.font('Helvetica').fontSize(10).fillColor('#475569').text(candidateEmail);
      }

      doc.moveDown(1);
      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#1E293B')
        .text(
          `Congratulations! Following your interviews and evaluation, ${companyName} is delighted to extend an official offer of employment for the position of ${jobTitle}.`,
          { lineGap: 4 }
        );

      doc.moveDown(1.2);

      // Summary Box
      const boxTop = doc.y;
      doc.roundedRect(56, boxTop, 483, 118, 6).fillAndStroke('#F8FAFC', '#E2E8F0');
      doc.fillColor('#3525CD').font('Helvetica-Bold').fontSize(11).text('OFFER SUMMARY', 74, boxTop + 14);

      const rows = [
        ['Position Title:', jobTitle],
        ['Employment Type:', jobType || 'Full-Time'],
        ['Company:', companyName],
        ['Compensation:', compensationText],
      ];

      let y = boxTop + 36;
      for (const [label, val] of rows) {
        doc.font('Helvetica-Bold').fontSize(10).fillColor('#475569').text(label, 74, y, { width: 130 });
        doc.font('Helvetica').fontSize(10).fillColor('#0F172A').text(val, 205, y, { width: 320 });
        y += 19;
      }

      doc.y = boxTop + 136;
      doc
        .font('Helvetica')
        .fontSize(11)
        .fillColor('#1E293B')
        .text(
          'This offer is contingent upon standard onboarding verification and acceptance of our company policies. Please review these terms and confirm your acceptance directly through your HireSphere Candidate Portal.',
          { lineGap: 4 }
        );

      doc.moveDown(2);
      doc.font('Helvetica').fontSize(11).fillColor('#0F172A').text('Warm regards,');
      doc.moveDown(0.5);
      doc.font('Helvetica-Bold').fontSize(11.5).text(`${companyName} Talent Acquisition Team`);
      doc.font('Helvetica').fontSize(10).fillColor('#475569').text('Issued via HireSphere ATS Platform');

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
