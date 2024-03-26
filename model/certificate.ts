import { RowDataPacket } from "mysql2";

export interface Certificate extends RowDataPacket {
  refid: string;
  descr: string;
  type: string;
  cert: string;
  prvkey: string;
}
