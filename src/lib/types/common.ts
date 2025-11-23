export interface Opportunity {
  opportunity_id: string;
  user_id: string;
  name: string;
  location: string;
  task: string;
  phone_number: string;
  requirement: string | null;
  assigned_to: string;
  priority: number;
  source: string;
  type_of_retailer: string;
  context_transfer_link: string | null;
  buyer_pincode: string | null;
  notes: string | null;
  istransactingbuyer: boolean;
  status: string;
  score: number | null;
  next_followup: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  last_transaction_date: string;
  date_times?: string[];
  preferred_product: string[] | string;
  isreassigned: boolean;
}
