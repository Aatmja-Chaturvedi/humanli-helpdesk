export const TICKET_CATEGORIES = [
  'Technical Support',
  'Billing',
  'Account Issues',
  'General Inquiry',
  'Other',
];

export const TICKET_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

export const ACTIVITY_EVENT_TYPES = [
  'TICKET_CREATED',
  'TICKET_UPDATED',
  'STATUS_CHANGED',
  'COMMENT_ADDED',
  'TICKET_RESOLVED',
];

export const STATUS_STYLES = {
  Open: 'bg-[#EFEBFD] text-[#5B3FD1] ring-1 ring-[#D9CFF8]',
  'In Progress': 'bg-[#FFF1ED] text-[#C85337] ring-1 ring-[#FFD4C9]',
  Resolved: 'bg-[#E8F9F6] text-[#118C7B] ring-1 ring-[#B8EDE5]',
  Closed: 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]',
};

export const STATUS_DOT_STYLES = {
  Open: 'bg-[#7657E8]',
  'In Progress': 'bg-[#FF8B70]',
  Resolved: 'bg-[#20BFA9]',
  Closed: 'bg-[#77758E]',
};

export const PRIORITY_STYLES = {
  Low: 'bg-[#F6F4FA] text-[#77758E] ring-1 ring-[#E9E5F1]',
  Medium: 'bg-[#EFEBFD] text-[#6242D6] ring-1 ring-[#DDD4FA]',
  High: 'bg-[#FFF5EC] text-[#C45D16] ring-1 ring-[#FDE0C2]',
  Urgent: 'bg-[#FFF1ED] text-[#D94326] ring-1 ring-[#FFC8BA]',
};

export const EVENT_STYLES = {
  TICKET_CREATED: 'bg-[#EFEBFD] text-[#5B3FD1] ring-1 ring-[#D9CFF8]',
  TICKET_UPDATED: 'bg-[#F3F0FF] text-[#4C35B5] ring-1 ring-[#DFD7FA]',
  STATUS_CHANGED: 'bg-[#FFF1ED] text-[#C85337] ring-1 ring-[#FFD4C9]',
  COMMENT_ADDED: 'bg-[#F6F4FA] text-[#25233D] ring-1 ring-[#E9E5F1]',
  TICKET_RESOLVED: 'bg-[#E8F9F6] text-[#118C7B] ring-1 ring-[#B8EDE5]',
};
