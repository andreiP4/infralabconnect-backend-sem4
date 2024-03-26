import { RowDataPacket } from "mysql2";

export interface CertificateAuthority extends RowDataPacket {
  refid: string;
  descr: string;
  serial: string;
  cert: string;
  prvkey: string;
  trust: string;
  randomserial: string;
}
