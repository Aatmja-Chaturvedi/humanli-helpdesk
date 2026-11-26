export const DEMO_ADMIN = {
  name: 'Aarav Malhotra',
  email: 'admin@humanli.ai',
  role: 'admin',
};

export const DEMO_USERS = [
  { name: 'Aditi Sharma', email: 'aditi.sharma@humanli.ai' },
  { name: 'Arjun Mehta', email: 'arjun.mehta@humanli.ai' },
  { name: 'Priya Verma', email: 'priya.verma@humanli.ai' },
  { name: 'Rohan Malhotra', email: 'rohan.malhotra@humanli.ai' },
  { name: 'Ananya Gupta', email: 'ananya.gupta@humanli.ai' },
  { name: 'Rahul Khanna', email: 'rahul.khanna@humanli.ai' },
  { name: 'Neha Kapoor', email: 'neha.kapoor@humanli.ai' },
  { name: 'Karan Patel', email: 'karan.patel@humanli.ai' },
  { name: 'Sneha Iyer', email: 'sneha.iyer@humanli.ai' },
  { name: 'Vikram Singh', email: 'vikram.singh@humanli.ai' },
];

export const DEMO_TICKETS = [
  {
    ownerEmail: 'aditi.sharma@humanli.ai',
    title: 'GST invoice PDF export fails on billing portal',
    description:
      'Whenever I click "Download GST Invoice" for the October cycle, the browser hangs and returns a 500 Internal Server Error. Need this urgently for finance reconciliation.',
    category: 'Billing',
    priority: 'High',
    status: 'Open',
    comments: [
      {
        authorEmail: 'aditi.sharma@humanli.ai',
        message: 'Tested on both Chrome and Safari; the issue reproduces consistently on invoice #INV-2026-104.',
      },
    ],
  },
  {
    ownerEmail: 'arjun.mehta@humanli.ai',
    title: 'Two-factor authentication recovery codes not appearing',
    description:
      'After enabling authenticator-based 2FA in security settings, the modal closed before displaying my backup recovery codes.',
    category: 'Account Issues',
    priority: 'Urgent',
    status: 'In Progress',
    comments: [
      {
        authorEmail: 'arjun.mehta@humanli.ai',
        message: 'Could you reset my backup code generation state without disabling active 2FA?',
      },
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Hi Arjun, I am reviewing your security session logs and will issue a fresh recovery-code token shortly.',
      },
    ],
  },
  {
    ownerEmail: 'priya.verma@humanli.ai',
    title: 'Webhook delivery retries delayed beyond 15 minutes',
    description:
      'Our staging endpoint missed two ticket-status webhook notifications during peak traffic, and retry intervals appear longer than configured.',
    category: 'Technical Support',
    priority: 'High',
    status: 'In Progress',
    comments: [
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Hi Priya, we noticed queue congestion in the ap-south-1 worker pool and scaled up consumers.',
      },
    ],
  },
  {
    ownerEmail: 'rohan.malhotra@humanli.ai',
    title: 'Request to add 5 additional team seats to workspace',
    description:
      'Our product operations team is onboarding five new analysts next Monday. Please share the pro-rated billing steps for upgrading our seat quota.',
    category: 'Billing',
    priority: 'Medium',
    status: 'Resolved',
    comments: [
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Hi Rohan, your workspace seat limit has been upgraded by 5 seats and the pro-rated invoice is ready under Billing.',
      },
      {
        authorEmail: 'rohan.malhotra@humanli.ai',
        message: 'Confirmed — all five seats are visible now. Thank you for the quick turnaround!',
      },
    ],
  },
  {
    ownerEmail: 'ananya.gupta@humanli.ai',
    title: 'SSO SAML metadata certificate rotation guidance',
    description:
      'Our identity provider certificate expires next month. Please confirm whether Humanli Helpdesk supports dual-certificate overlap during rotation.',
    category: 'General Inquiry',
    priority: 'Low',
    status: 'Resolved',
    comments: [
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Hi Ananya, yes — you can upload a secondary X.509 certificate in SSO settings before retiring the old one.',
      },
    ],
  },
  {
    ownerEmail: 'rahul.khanna@humanli.ai',
    title: 'API rate-limit headers missing on /tickets endpoint',
    description:
      'Our internal monitoring script checks X-RateLimit-Remaining headers, which seem absent on certain paginated responses.',
    category: 'Technical Support',
    priority: 'Medium',
    status: 'Open',
    comments: [],
  },
  {
    ownerEmail: 'neha.kapoor@humanli.ai',
    title: 'Unable to update registered company domain after rebrand',
    description:
      'We migrated from our legacy domain to our new corporate domain and need the primary workspace email domain updated for all members.',
    category: 'Account Issues',
    priority: 'High',
    status: 'Open',
    comments: [
      {
        authorEmail: 'neha.kapoor@humanli.ai',
        message: 'DNS TXT verification record has already been published on the new domain.',
      },
    ],
  },
  {
    ownerEmail: 'karan.patel@humanli.ai',
    title: 'Production dashboard timeout for large date ranges',
    description:
      'Selecting a 90-day window in analytics occasionally triggers a gateway timeout error during morning standup hours.',
    category: 'Technical Support',
    priority: 'Urgent',
    status: 'In Progress',
    comments: [
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Hi Karan, we are optimizing the aggregation index and testing a fix in production right now.',
      },
    ],
  },
  {
    ownerEmail: 'sneha.iyer@humanli.ai',
    title: 'Clarification on data residency and SOC 2 compliance report',
    description:
      'Our security review board requested the latest SOC 2 Type II attestation and confirmation of Mumbai region storage.',
    category: 'General Inquiry',
    priority: 'Low',
    status: 'Closed',
    comments: [
      {
        authorEmail: 'admin@humanli.ai',
        message: 'Shared the compliance package via our trust portal. Closing this ticket as confirmed.',
      },
    ],
  },
  {
    ownerEmail: 'vikram.singh@humanli.ai',
    title: 'Custom Slack alert formatting for urgent escalations',
    description:
      'Would like to include ticket category and requester department in the Slack alert payload for Urgent tickets.',
    category: 'Other',
    priority: 'Medium',
    status: 'Open',
    comments: [],
  },
];
