import React from 'react';

const Icon: React.FC<{ children: string }> = ({ children }) => (
  <span className="material-symbols-outlined" aria-hidden="true">{children}</span>
);

export const ImagingSection: React.FC = () => (
  <section id="retinal-imaging" className="landing-imaging landing-section-space" aria-labelledby="imaging-title">
    <div className="landing-container landing-feature-grid">
      <div className="landing-feature-copy">
        <p className="landing-eyebrow">A closer look</p>
        <h2 id="imaging-title" className="landing-section-title">Every image.<br />In the right context.</h2>
        <p className="landing-section-description">Retinal imaging is one part of the story. Bring it alongside patient history and review notes for a more considered clinical assessment.</p>
        <ul className="landing-feature-points">
          <li><Icon>visibility</Icon><div><h3>A dedicated view for each eye</h3><p>Keep right and left eye images clearly identified throughout the case.</p></div></li>
          <li><Icon>zoom_in</Icon><div><h3>Room to examine the detail</h3><p>Preview and enlarge selected images before continuing to review.</p></div></li>
          <li><Icon>clinical_notes</Icon><div><h3>Evidence beside the assessment</h3><p>Keep the image and its clinical context close to the decision.</p></div></li>
        </ul>
        <a className="landing-text-link landing-inline-link" href="#governance">Explore clinical oversight <Icon>arrow_forward</Icon></a>
      </div>
      <figure className="landing-retina-figure">
        <div className="landing-retina-heading"><span>Fundus photography</span><span>Retinal view</span></div>
        <div className="landing-retina-study">
          <div className="landing-retina-orbit" aria-hidden="true" />
          <img src="/images/clean_retina_fundus.jpg" alt="Fundus photograph showing the retinal surface and branching blood vessels" width="420" height="420" loading="lazy" />
          <svg className="landing-retina-guides" viewBox="0 0 520 420" fill="none" aria-hidden="true"><path d="M56 76H126L169 119M357 290L399 332H468" /><circle cx="169" cy="119" r="4" /><circle cx="357" cy="290" r="4" /></svg>
          <span className="landing-retina-note">Image detail</span>
          <span className="landing-retina-note landing-retina-note-bottom">Clinical context</span>
        </div>
        <figcaption><Icon>image</Icon><span>From the image to the wider patient story.</span></figcaption>
      </figure>
    </div>
  </section>
);

const roles = [
  { icon: 'assignment_ind', label: 'Reception & intake', title: 'A thoughtful beginning.', description: 'Register the patient, capture their concerns and prepare the case with a structured intake conversation.', items: ['Patient registration', 'Intake conversation', 'Image preparation'] },
  { icon: 'stethoscope', label: 'Clinical review', title: 'Space for clinical judgement.', description: 'Move from the review queue into the patient context, images and care directives that inform your assessment.', items: ['Prioritised worklist', 'Review notes and directives', 'Clinician sign off'] },
  { icon: 'calendar_month', label: 'Care coordination', title: 'A clear next step.', description: 'Keep patient records and internal appointments in view as the team prepares for the next visit.', items: ['Patient history', 'Document directory', 'Internal appointments'] },
];

export const CareTeamSection: React.FC = () => (
  <section id="care-team" className="landing-container landing-section-space" aria-labelledby="team-title">
    <div className="landing-section-heading"><div><p className="landing-eyebrow">Built around the clinic</p><h2 id="team-title" className="landing-section-title">Different responsibilities.<br />One shared patient journey.</h2></div><p className="landing-section-description">A focused workspace for each part of the visit, with patient context connecting the team.</p></div>
    <div className="landing-team-grid">
      {roles.map((role, index) => <article className="landing-team-role" key={role.label}>
        <div className="landing-role-marker"><Icon>{role.icon}</Icon><span>0{index + 1}</span></div>
        <p className="landing-role-label">{role.label}</p><h3>{role.title}</h3><p>{role.description}</p>
        <ul>{role.items.map(item => <li key={item}><Icon>check</Icon>{item}</li>)}</ul>
      </article>)}
    </div>
  </section>
);

export const ContinuitySection: React.FC = () => (
  <section id="continuity" className="landing-continuity landing-section-space" aria-labelledby="continuity-title">
    <div className="landing-container landing-feature-grid">
      <figure className="landing-journey-figure">
        <div className="landing-journey-heading"><Icon>folder_shared</Icon><span>The patient journey</span></div>
        <ol className="landing-journey-track">
          <li><span className="landing-journey-dot"><Icon>chat_bubble</Icon></span><div><h3>Understand the presentation</h3><p>Concerns, history and intake notes</p></div></li>
          <li><span className="landing-journey-dot"><Icon>image</Icon></span><div><h3>Bring the evidence together</h3><p>Retinal images and clinical context</p></div></li>
          <li><span className="landing-journey-dot"><Icon>edit_note</Icon></span><div><h3>Record the clinical review</h3><p>Assessment, notes and care directives</p></div></li>
          <li><span className="landing-journey-dot"><Icon>event_available</Icon></span><div><h3>Prepare for the next visit</h3><p>Previous records and appointments</p></div></li>
        </ol>
        <figcaption><Icon>person</Icon>Patient context at every step</figcaption>
      </figure>
      <div className="landing-feature-copy">
        <p className="landing-eyebrow">Continuity of care</p>
        <h2 id="continuity-title" className="landing-section-title">The visit ends.<br />The context stays relevant.</h2>
        <p className="landing-section-description">A meaningful review starts with what came before. Make room for previous visits, recorded imaging and the notes behind earlier decisions.</p>
        <div className="landing-continuity-details"><div><h3>Look back with context</h3><p>Explore the patient timeline and available records without losing sight of the current case.</p></div><div><h3>Look ahead with clarity</h3><p>Bring review notes and internal appointments into the conversation about what comes next.</p></div></div>
        <a className="landing-text-link landing-inline-link" href="#pipeline">See the connected workflow <Icon>arrow_forward</Icon></a>
      </div>
    </div>
  </section>
);

const questions = [
  ['Who is OcuAgent designed for?', 'OcuAgent brings reception, patient intake and ophthalmology review into a shared clinical workspace. Each part of the visit keeps the selected patient and encounter in context.'],
  ['Does OcuAgent replace clinical judgement?', 'No. OcuAgent is designed for clinical decision support. The clinician reviews the evidence, records the assessment and remains responsible for final decisions and sign off.'],
  ['What kind of imaging does the workflow cover?', 'The workflow focuses on fundus photography, with separate right and left eye image handling. OCT and slit lamp imaging are outside the current project scope.'],
  ['How does the intake conversation fit into a visit?', 'The intake workspace brings a conversation, patient summary and saved notes together before imaging and clinical review. Quick inquiries help structure the conversation while keeping the patient context visible.'],
  ['Does the schedule connect to external hospital systems?', 'The current schedule is for internal appointments. External hospital booking and live EHR connections are outside the current scope.'],
];

export const LandingFAQ: React.FC = () => (
  <section id="questions" className="landing-container landing-faq landing-section-space" aria-labelledby="faq-title">
    <div><p className="landing-eyebrow">A little more clarity</p><h2 id="faq-title" className="landing-section-title">Common questions.</h2><p className="landing-section-description">The workspace, the workflow and the clinician’s role.</p></div>
    <div className="landing-faq-list">{questions.map(([question, answer]) => <details key={question}><summary>{question}<Icon>add</Icon></summary><p>{answer}</p></details>)}</div>
  </section>
);
