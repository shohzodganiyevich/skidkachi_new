import { AutoIncrement, Column, DataType, Model, Table } from "sequelize-typescript";

interface IBotCreationAttr {
  user_id: number |undefined;
  last_state: string;
}

@Table({ tableName: "address" })
export class Address extends Model<Address, IBotCreationAttr> {
  @Column({
    type: DataType.INTEGER,
    primaryKey: true,
    autoIncrement:true
  })
  declare id: number;

  @Column({
    type: DataType.BIGINT,
  })
  declare user_id: string;

  @Column({
    type: DataType.STRING(50),
  })
  declare name: string;

  @Column({
    type: DataType.STRING(50),
  })
  declare address: string;

  @Column({
    type: DataType.STRING(50),
  })
  declare location: string;

  @Column({
    type: DataType.STRING(15),
  })
  declare last_state: string;
}
