import { Injectable } from "@nestjs/common";
import { CreateBotDto } from "./dto/create-bot.dto";
import { UpdateBotDto } from "./dto/update-bot.dto";
import { InjectModel } from "@nestjs/sequelize";
import { Bot } from "./models/bot.model";
import { InjectBot } from "nestjs-telegraf";
import { BOT_NAME } from "../app.constants";
import { Context, Markup, Telegraf } from "telegraf";
import { Address } from "./models/address.model";
import { Op } from "sequelize";

@Injectable()
export class BotService {
  constructor(
    @InjectModel(Bot) private readonly botModel: typeof Bot,
    @InjectModel(Address) private readonly addressModel: typeof Address,
    @InjectBot(BOT_NAME) private readonly bot: Telegraf<Context>
  ) {}

  async start(ctx: Context) {
    try {
      const user_id = ctx.from!.id;
      const user = await this.botModel.findByPk(user_id);
      if (!user) {
        await this.botModel.create({
          user_id,
          username: ctx.from!.username,
          first_name: ctx.from!.first_name,
          last_name: ctx.from!.last_name,
          language_code: ctx.from!.language_code,
        });
        await ctx.replyWithHTML(
          `Iltimos, <b>📞Telefon raqamni yuborish</b> tugmasini bosing`,
          {
            ...Markup.keyboard([
              Markup.button.contactRequest(`📞Telefon raqamni yuborish`),
            ])
              .oneTime()
              .resize(),
          }
        );
      } else if (!user.is_active) {
        await ctx.replyWithHTML(
          `Iltimos, <b>📞Telefon raqamni yuborish</b> tugmasini bosing`,
          {
            ...Markup.keyboard([
              Markup.button.contactRequest(`📞Telefon raqamni yuborish`),
            ])
              .oneTime()
              .resize(),
          }
        );
      } else {
        await ctx.replyWithHTML(
          `Bu bot skidkachi tizimida faoliyat olib borayotgan Magazin egalari uchun`,
          {
            ...Markup.removeKeyboard(), //Keyinchalik Owner buttonlari chiqariladi
          }
        );
      }
    } catch (error) {
      console.log("Error on start");
    }
  }

  async onContact(ctx: Context) {
    try {
      if ("contact" in ctx.message!) {
        const user_id = ctx.from!.id;
        const user = await this.botModel.findByPk(user_id);
        if (!user) {
          await ctx.replyWithHTML("/start", {
            ...Markup.keyboard([`/start`]).oneTime().resize(),
          });
        } else if (ctx.message!.contact.user_id != user_id) {
          await ctx.replyWithHTML("O'zingizni telefonizni yuboring", {
            ...Markup.keyboard([
              [Markup.button.contactRequest(`📞Telefon raqamni yuborish`)],
            ])
              .oneTime()
              .resize(),
          });
        } else {
          const phone = ctx.message.contact.phone_number;
          user.is_active = true;
          user.phone_number = phone[0] == "+" ? phone : "+" + phone;
          await user.save();
          await this.mainMenu(
            ctx,
            `Bu bot skidkachi tizimida faoliyat olib borayotgan Magazin egalari uchun`
          );
          await ctx.replyWithHTML("Siz ro'yxatdan o'tdingiz", {
            ...Markup.keyboard(["Sozlamalat", "Manzillar"]).oneTime().resize(),
          });
        }
      }
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }

  async onStop(ctx: Context) {
    try {
      const user_id = ctx.from!.id;
      const user = await this.botModel.findByPk(user_id);
      await this.bot.telegram.sendChatAction(user_id, "record_voice");
      await this.bot.telegram.sendMessage(user_id, "salom");
      if (user) {
        user.is_active = false;
        await user.save();

        await ctx.replyWithHTML(
          "Siz botda faoliyatingizni to'xtatdingiz. Qayta ishga tushirish uchun <b>start</b>",
          {
            ...Markup.keyboard([`/start`]).oneTime().resize(),
          }
        );
      }
    } catch (error) {
      console.log(`Error on Stop`, error);
    }
  }

  async sendOtp(phone_number: string, OTP: string) {
    try {
      const user = await this.botModel.findOne({ where: { phone_number } });
      if (!user || !user.is_active) {
        return false;
      }
      await this.bot.telegram.sendMessage(user.user_id, "Verify code: " + OTP);
      return true;
    } catch (error) {
      console.log(`Error on Send OTP`, error);
    }
  }

  async mainMenu(ctx: Context, menuText = "Manzillar menyusi") {
    try {
      await ctx.replyWithHTML(menuText, {
        ...Markup.keyboard([["Mening manzillarim", "Yangi manzil qo'shish"]]),
      });
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }

  async onText(ctx: Context) {
    try {
      const user_id = ctx.from!.id;
      if ("contact" in ctx.message!) {
        const user = await this.botModel.findByPk(user_id);
        if (!user) {
          await ctx.replyWithHTML("/start", {
            ...Markup.keyboard([`/start`]).resize(),
          });
        }
      } else {
        //-------------Address-----------------
        const address = await this.addressModel.findOne({
          where: { user_id, last_state: { [Op.ne]: "finish" } },
          order: [["id", "DESC"]],
        });
        if (address) {
          switch (address.last_state) {
            case "name":
              // address.name = ctx.message.text;
              address.last_state = "address";
              await address.save();
              await ctx.replyWithHTML(
                "Manzilni kiriting (masalan, Farxod 23):"
              );
              break;
            case "address":
              // address.address = ctx.message.text;
              address.last_state = "location";
              await address.save();
              await ctx.replyWithHTML("Manzil lokatsiyasini yuboring:", {
                ...Markup.keyboard([
                  [Markup.button.locationRequest("Lokatsiyani yubiring")],
                ]),
              });
          }
        }
        //-------------Car-----------------
        //-------------Shop-----------------
      }
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }

  async onLocation(ctx: Context) {
    try {
      const user_id = ctx.from!.id;
      if ("contact" in ctx.message!) {
        const user = await this.botModel.findByPk(user_id);
        if (!user) {
          await ctx.replyWithHTML("/start", {
            ...Markup.keyboard([`/start`]).resize(),
          });
        }
      } else {
        //-------------Address-----------------
        const address = await this.addressModel.findOne({
          where: { user_id, last_state: { [Op.ne]: "finish" } },
          order: [["id", "DESC"]],
        });
        if (address) {
          // address.location = `${ctx.message.location.latitude}|${ctx.message.location.longitude}`;
          address.last_state = "finish";
          await address.save();
        }
        //-------------Car-----------------
        //-------------Shop-----------------
      }
    } catch (error) {
      console.log(`Error on Contact`, error);
    }
  }
  async showAddresses(ctx: Context) {
    try {
      const user_id = ctx.from?.id;
      const user = await this.botModel.findByPk(user_id);

      if (!user) {
        await ctx.replyWithHTML("/start", {
          ...Markup.keyboard([["/start"]]).resize(),
        });
      }

      const addresses = await this.addressModel.findAll({
        where: { user_id, last_state: "finish" },
      });

      if (!addresses.length) {
        await ctx.replyWithHTML("Sizda manzil qoshilmagan");
      }

      addresses.forEach(async (address) => {
        await ctx.replyWithHTML(
          `<b>Manzil nomi:</b> ${address.name}\n<b>Manzil nomi:</b> ${address.address}\n`,
          {
            reply_markup: {
              inline_keyboard: [
                [
                  {
                    text: "Lokatsiyani ko'rish",
                    callback_data: `loc_${address.id}`,
                  },
                  {
                    text: "Lokatsiyani o'chirish",
                    callback_data: `del_${address.id}`,
                  },
                ],
              ],
            },
          }
        );
      });
    } catch (error) {
      console.log(error);
    }
  }
}
