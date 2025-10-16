import { Column, DataType, Model, Table } from "sequelize-typescript";

interface IOtpCreationAttr {
  phone_number: string;
  otp: string;
  expiration_time: Date;
}

@Table({ tableName: "otp" })
export class Otp extends Model<Otp, IOtpCreationAttr> {
  @Column({
    type: DataType.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  })
  declare id: number;

  @Column({
    type: DataType.STRING,
    allowNull: false,
  })
  declare phone_number: string;

  @Column({
    type: DataType.STRING,
  })
  declare otp: string;

  @Column({
    type: DataType.DATEONLY,
  })
  declare expiration_time: Date;

  @Column({
    type: DataType.BOOLEAN,
    defaultValue: false,
  })
  declare verified: boolean;
}
