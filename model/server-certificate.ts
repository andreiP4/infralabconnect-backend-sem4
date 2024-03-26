import { RowDataPacket } from "mysql2";

export interface ServerCertificate extends RowDataPacket {
  refid: string;
  descr: string;
}
