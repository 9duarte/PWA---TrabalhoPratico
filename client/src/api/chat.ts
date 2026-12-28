export interface Message {
  id: number;
  sender: 'VISITOR' | 'STAFF';
  body: string;
  createdAt: string;
}
