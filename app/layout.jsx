import './globals.css';

export const metadata = {
 title: 'Killed AI — Obituary Index',
 description: 'A searchable graveyard for discontinued AI models, products, and features, with official sources for each record.',
 applicationName: 'Killed AI',
 openGraph: {title:'Killed AI — Obituary Index',description:'AI models, products, and features that have gone offline or are headed there.',type:'website'},
};
export const viewport = {themeColor:'#191e15'};
export default function Layout({children}) {
 return <html lang="en"><body>{children}</body></html>;
}
