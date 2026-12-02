export type HomeIconKey =
  | 'calendar'
  | 'headphones'
  | 'heart'
  | 'message'
  | 'shield'
  | 'sparkles'
  | 'users';

export type CustomTripPoint = {
  label: string;
  icon: HomeIconKey;
};

// Home page content: the custom-trip points shown beside the final call to action.
export const customTripPoints: CustomTripPoint[] = [
  { label: 'Private groups and families', icon: 'users' },
  { label: 'Honeymoon and celebration setups', icon: 'sparkles' },
  { label: 'Quote discussion on WhatsApp', icon: 'message' },
];
