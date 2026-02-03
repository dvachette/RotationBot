import { Client, GatewayIntentBits, Guild, NonThreadGuildBasedChannel, TextChannel, User } from "discord.js";
import * as dotenv from "dotenv";
import cron from "node-cron"
dotenv.config();

const { DISCORD_TOKEN, DISCORD_CLIENT_ID } = process.env;

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
    ]
});
client.once("clientReady", () => {
    console.log(`Logged in as ${client.user?.tag}!`);
});

client.on("guildCreate", (guild) => {
    console.log(`Joined a new guild: ${guild.name}`);
});

client.login(DISCORD_TOKEN);


const generalChannelsNames = ["general", "général", "chat", "discussion"];

async function sendMessageToChannel(message: string) {
    const guilds = client.guilds.cache;
    guilds.forEach(async (guild) => {
        const channels = await guild.channels.fetch();
        const channelsWithoutNulls = channels.filter((channel) => channel !== null);
        const generalChannel = channelsWithoutNulls.find((channel) =>
            generalChannelsNames.includes(channel.name.toLowerCase()) &&
            channel.isTextBased()
        ) as TextChannel;
        if (generalChannel) {
            const user = await getRandomUserFromGuild(guild.id);
            message = message.replace("{user}", `<@${(user as User).id}>`);
            generalChannel.send(message);
            console.log(`Message sent to ${guild.name} in channel ${generalChannel.name}`);
        }
    });
}

async function getRandomUserFromGuild(guildId: string) {
  // Récupère la guilde
  const guild = await client.guilds.fetch(guildId);

  // Récupère tous les membres
  const members = await guild.members.fetch();

  // Transforme en tableau et filtre les bots
  const humanMembers = Array.from(members.values()).filter(member => !member.user.bot);

  if (humanMembers.length === 0) return null; // Aucun humain dans la guilde

  // Tirage aléatoire
  const randomIndex = Math.floor(Math.random() * humanMembers.length);
  return humanMembers[randomIndex].user;
}

// Schedule a CRON job to send a message every hour (between 8am and 8 pm), which has a 20% chance to run 
cron.schedule("0 8-20 * * *", () => {
    if (Math.random() < 0.2) {
        sendMessageToChannel("{user} tu tournes !");
    }
});

