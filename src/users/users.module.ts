import { Module } from "@nestjs/common";
import { UsersService } from "./users.service";
import { UsersController } from "./users.controller";
import { SequelizeModule } from "@nestjs/sequelize";
import { User } from "./entities/user.entity";
import { MailModule } from "../mail/mail.module";
import { BotModule } from "../bot/bot.module";
import { SmsModule } from "../sms/sms.module";
import { Otp } from "./entities/otp.entity";

@Module({
  imports: [
    SequelizeModule.forFeature([User, Otp]),
    MailModule,
    BotModule,
    SmsModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
