const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// MUDA AQUI OS TEUS NÚMEROS
const NUMERO_MPESA = '258858726174';
const NUMERO_EMOLA = '258870559004';
const NOME_LOJA = 'STORMBREAKER NET';

const pacotes = {
    '1': { nome: '1GB', preco: '50 MT', validade: '1 Dia' },
    '2': { nome: '3GB', preco: '120 MT', validade: '7 Dias' },
    '3': { nome: '5GB', preco: '180 MT', validade: '15 Dias' },
    '4': { nome: '10GB', preco: '300 MT', validade: '30 Dias' },
    '5': { nome: '20GB', preco: '500 MT', validade: '30 Dias' },
    '6': { nome: '50GB', preco: '1000 MT', validade: '30 Dias' }
};

function menu() {
    let texto = `*${NOME_LOJA}* 🔥\nBem-vindo! Escolha um pacote:\n\n`;
    for (let k in pacotes) {
        texto += `*${k}* - ${pacotes[k].nome} - ${pacotes[k].preco} (${pacotes[k].validade})\n`;
    }
    texto += `\nDigite o número do pacote. Ex: *1*\nDigite *0* para ver o menu`;
    return texto;
}

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
    console.log('Escaneie o QR Code');
});

client.on('ready', () => {
    console.log('Bot pronto!');
});

client.on('message', async msg => {
    try {
        const texto = msg.body.trim().toLowerCase();
        if (msg.from.includes('@g.us')) return;

        if (texto === 'oi' || texto === 'ola' || texto === 'menu' || texto === '0' || texto === 'inicio') {
            await msg.reply(menu());
            return;
        }

        if (pacotes[texto]) {
            let p = pacotes[texto];
            let resposta = `*Você escolheu:* ${p.nome} - ${p.preco}\n\n*COMO PAGAR:*\n\n*1. M-PESA:*\nEnvie *${p.preco}* para: *${NUMERO_MPESA}*\n\n*2. E-MOLA:*\nEnvie *${p.preco}* para: *${NUMERO_EMOLA}*\n\nDepois envie o comprovativo aqui 📸\nApós confirmar, envio o seu pacote em poucos minutos. ✅\n\nDigite *0* para voltar ao menu`;
            await msg.reply(resposta);
            return;
        }

        if (msg.hasMedia) {
            await msg.reply(`Comprovativo recebido! ✅\nEstou a verificar o pagamento. Aguarde alguns minutos, vou ativar o seu pacote.`);
            return;
        }

        await msg.reply(`Não entendi. Digite *0* para ver o menu.`);
    } catch (e) {
        console.log(e);
    }
});

app.get('/', (req, res) => res.send('Bot Online!'));
app.listen(PORT, () => console.log('Servidor na porta ' + PORT));
client.initialize();
