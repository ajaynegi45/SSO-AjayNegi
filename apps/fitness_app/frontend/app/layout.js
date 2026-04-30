import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata = {title: "Fitness App — SSO", description: "Fitness application with OIDC SSO"};
export default function RootLayout({children}) {
    return (
        <html lang="en">
        <head>
            <link rel="preconnect" href="https://fonts.googleapis.com"/>
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
                  rel="stylesheet"/>
        </head>
        <body>
        <Navbar/>
        {children}
        </body>
        </html>
    );
}
