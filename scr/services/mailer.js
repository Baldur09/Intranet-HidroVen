require('dotenv').config();
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

function mascararCorreo(correo) {
    if (!correo || !correo.includes('@')) return '***';
    const [usuario, dominio] = correo.trim().split('@');
    const visible = usuario.slice(0, 2);
    const ocultos = '*'.repeat(Math.max(usuario.length - 2, 2));
    return `${visible}${ocultos}@${dominio}`;
}

async function enviarCodigoRecuperacion(destinatario, codigo) {
    const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || `"Intranet Hidroven Lara" <${process.env.SMTP_USER}>`,
        to: destinatario,
        subject: 'Codigo de verificacion - Intranet Hidroven',
        text: `Intranet Hidroven Lara\n\nTu codigo de verificacion de 6 digitos es: ${codigo}\n\nEste codigo vence en 10 minutos. Si no lo solicitaste, puedes ignorar este mensaje.`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 440px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
                <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: bold; color: #005691; text-transform: uppercase;">
                    Intranet Hidroven Lara
                </p>
                <h2 style="margin: 0 0 12px 0; font-size: 20px; color: #0f172a;">
                    Código de verificación
                </h2>
                <p style="margin: 0 0 16px 0; font-size: 14px; color: #334155;">
                    Ingresa el siguiente código de 6 dígitos para continuar con el restablecimiento de tu contraseña:
                </p>
                <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; padding: 14px; background: #f8fafc; border: 1px solid #cbd5e1; color: #0f172a; text-align: center; border-radius: 8px; margin: 16px 0;">
                    ${codigo}
                </div>
                <p style="margin: 0; font-size: 12px; color: #64748b;">
                    Válido por 10 minutos. Si no solicitaste este código, ignora este correo.
                </p>
            </div>
        `
    });

    console.log('Correo enviado:', info.messageId, info.accepted);
    return info;
}

module.exports = {
    transporter,
    mascararCorreo,
    enviarCodigoRecuperacion
};