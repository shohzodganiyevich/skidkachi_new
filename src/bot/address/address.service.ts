import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/sequelize";
import { InjectBot } from "nestjs-telegraf";
import { Context, Markup, Telegraf } from "telegraf";
import { Bot } from "../models/bot.model";
import { BOT_NAME } from "../../app.constants";
import { Address } from "../models/address.model";

@Injectable()
export class AddressService {
  constructor(
    @InjectModel(Bot) private readonly botModel: typeof Bot,
    @InjectModel(Address) private readonly addressModel: typeof Address,
    @InjectBot(BOT_NAME) private readonly bot: Telegraf<Context>
  ) {}

  async addressMenu(ctx: Context, menuText = "Manzillar menyusi") {
    try {
      await ctx.replyWithHTML(menuText, {
        ...Markup.keyboard([["Mening manzillarim", "Yangi manzil qo'shish"]]),
      });
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }

  async addNewAddress(ctx: Context) {
    try {
      const user_id = ctx.from?.id;
      const user = await this.botModel.findByPk(user_id);
      if (!user) {
        await ctx.replyWithHTML("/start", {
          ...Markup.keyboard([["/start"]]).resize(),
        });
      }
      await this.addressModel.create({ user_id, last_state: "name" });

      await ctx.replyWithHTML("Yangi manzil kiriting:", {
        ...Markup.removeKeyboard(),
      });
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }

  async showLocation(ctx: Context) {
    try {
      const contextAction = ctx.callbackQuery!["data"];
      const contextMessage = ctx.callbackQuery!["message"];
      const address_id = contextAction.split("_")(1);
     const address= await this.addressModel.destroy({ where: { id: address_id } });
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }
  async delLocation(ctx: Context) {
    try {
      const contextAction = ctx.callbackQuery!["data"];
      const address_id = contextAction.split("_")(1);
      await this.addressModel.destroy({ where: { id: address_id } });
      await ctx.replyWithHTML("Manzil o'chirildi");
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }
}
