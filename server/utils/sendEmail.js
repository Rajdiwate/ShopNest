import nodeMailer from "nodemailer"


const sendEmail = async(options)=>{

    // Local development without SMTP: print the email instead of failing the request.
    if(!process.env.SMTP_MAIL || !process.env.SMTP_PASSWORD){
        if(process.env.NODE_ENV === "production") throw new Error("Email is not configured")
        console.log(`\n[email to ${options.email}] ${options.subject}\n${options.message}\n`)
        return
    }

    const transporter = nodeMailer.createTransport({
        host : "smtp.gmail.com",
        port : 465,
        service :process.env.SMTP_SERVICE,
        auth : {
            user : process.env.SMTP_MAIL,
            pass : process.env.SMTP_PASSWORD
        }
    })

    const mailOptions = {
        from : process.env.SMTP_MAIL,
        to : options.email,
        subject: options.subject,
        text: options.message

    }


    await transporter.sendMail(mailOptions)

    }


export default sendEmail
