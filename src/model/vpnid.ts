import { RowDataPacket } from "mysql2";

export interface VpnId extends RowDataPacket {
  vpnid: number;
}
