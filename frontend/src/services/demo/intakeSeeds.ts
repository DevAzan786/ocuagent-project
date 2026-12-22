import type { ChatMessage, IntakeExtractionData } from '../../features/reception/types/intakeChat';

export const INTAKE_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'ai',
    text: 'Assalam-o-Alaikum Ayesha! I can see from your hospital records that you visited us in March 2024. How long have you had blurry vision in your right eye, and have you noticed any dark spots or flashes?',
    timestamp: '10:14 AM',
  },
  {
    id: 'msg-2',
    sender: 'patient',
    text: 'Taqreeban 3 hafte se hai. Pehle thoda tha lekin ab barh raha hai. Right eye mein kaale dhabbe (dark spots) bhi nazar aate hain jab roshni mein dekhoon.',
    timestamp: '10:15 AM',
    subtext: 'Transcribed & Facilitated',
    avatarText: 'AM',
  },
  {
    id: 'msg-3',
    sender: 'ai',
    text: 'Thank you for confirming. Are you having more difficulty reading in low light or driving at night? Also, are the floaters staying in one place or moving across your field of view?',
    timestamp: '10:15 AM',
  },
  {
    id: 'msg-4',
    sender: 'patient',
    text: 'Raat ko drive karna bohat mushkil ho gaya hai, bilkul dhoondla lagta hai. Aur floaters aage peeche hilte hain jab ankh ghumaati hoon.',
    timestamp: '10:16 AM',
    subtext: 'Transcribed & Facilitated',
    avatarText: 'AM',
  },
];

export const INTAKE_SUMMARY: IntakeExtractionData = {
  primarySymptom: 'Blurry vision + floaters, Right eye (OD)',
  progression: '3 weeks, worsening severity',
  nightVision: 'Significantly reduced (impairing driving)',
  riskClass: 'HIGH · DM Type 2 (8 yrs) with prior DR Grade 1',
};

