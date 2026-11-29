export interface CalendarViewProps {
  items: Array<{
    id: string;
    status: string;
    opportunity: {
      id: string;
      title: string;
      type: string;
      deadline: Date | null;
      organizer: string;
      url: string;
    };
  }>;
  onStatusChange: (opportunityId: string, newStatus: string) => Promise<void>;
  onRemove: (opportunityId: string) => Promise<void>;
}