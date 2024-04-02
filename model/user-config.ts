import { RowDataPacket } from "mysql2";

export interface UserConfig extends RowDataPacket {
  email: string;
  cert: string;
  prvkey: string;
  remote: string;
}
