import { RowDataPacket } from "mysql2";

export interface Config extends RowDataPacket {
  email: string;
  vpnid: string;
  caref: string;
  certref: string;
  description: string;
  data_ciphers: string;
  tls: string;
  data_ciphers_fallback: string;
  digest: string;
  dev_mode: string;
  protocol: string;
  localport: string;
}
