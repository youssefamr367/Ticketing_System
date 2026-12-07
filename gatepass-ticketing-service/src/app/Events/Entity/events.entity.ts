export class Events {
  id: number;
  title: string;
  venue_id: number;
  start_time: Date;
  end_time: Date;
  status: string;
  created_at: Date;
  updated_at: Date;

  constructor(data: Partial<Events>) {
    ((this.id = data.id!),
      (this.title = data.title!),
      (this.venue_id = data.venue_id!),
      (this.start_time = data.start_time!),
      (this.end_time = data.end_time!),
      (this.status = data.status!),
      (this.created_at = data.created_at!),
      (this.updated_at = data.updated_at!));
  }
}
