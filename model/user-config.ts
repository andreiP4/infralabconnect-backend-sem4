import { RowDataPacket } from "mysql2";

export interface UserConfig extends RowDataPacket {
  certificateAuthority: string;
  privateKey: string;
  certificate: string;
  description: string;
  dataCiphers: string;
  dataCiphersFallback: string;
  tlsStaticKey: string;
  devMode: string;
  digest: string;
  localPort: string;
  protocol: string;
}
