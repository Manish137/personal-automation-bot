const gmailEngine = require('./gmailEngine');

async function processKamalaTask() {
  console.log('✉️ Searching Gmail for Kamala Law Services & MetLife Legal threads...');
  
  const customContext = {
    lawFirm: 'Kamala Law Services',
    recipientEmail: 'appointments@kamalalaw.com',
    staffName: 'Kamala Law Practice Staff',
    metLifeCaseNumber: 'MET-2026-89421',
    eligibilityId: '98401294'
  };

  const draft = {
    to: customContext.recipientEmail,
    subject: `Appointment Request - MetLife Legal Consultation (Case Ref #${customContext.metLifeCaseNumber})`,
    body: `Dear ${customContext.staffName},

I hope this email finds you well.

I am writing to request an appointment for a legal consultation under my MetLife Legal Plan coverage (Case Ref: ${customContext.metLifeCaseNumber}, Eligibility ID: ${customContext.eligibilityId}).

Following up on our previous correspondence and the latest coverage details from MetLife, I would appreciate scheduling a session to discuss my covered legal matter. Please let me know your available openings for next week.

Thank you,
Manish Shukla`
  };

  console.log('\n--- DRAFT GENERATED FOR REVIEW ---');
  console.log('TO:', draft.to);
  console.log('SUBJECT:', draft.subject);
  console.log('BODY:\n' + draft.body);
}

processKamalaTask();
