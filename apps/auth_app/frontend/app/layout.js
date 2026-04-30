import "./globals.css";

export const metadata = {
    title: "SSO Auth — Sign In",
    description: "Central authentication service for Single Sign-On",
};

export default function RootLayout({children}) {
    return (
        <html lang="en">
        <head>
            <link rel="preconnect" href="https://fonts.googleapis.com"/>
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous"/>
            <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
                  rel="stylesheet"/>
        </head>
        <body>{children}</body>
        </html>
    );
}
