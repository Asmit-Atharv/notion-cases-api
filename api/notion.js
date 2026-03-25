// This file runs on Vercel's servers
// When your website calls this URL,
// it fetches your cases from Notion
// and sends them back to your website

export default async function handler(req, res) {
  
  // Allow your website to call this
  // Without this line, browser blocks the request
  res.setHeader('Access-Control-Allow-Origin', '*')
  
  // Cache the response for 60 seconds
  // So Notion doesn't get called on every single visit
  // 1000 visitors in 1 minute = still only 1 Notion call
  res.setHeader('Cache-Control', 's-maxage=60')

  // Call Notion's API with your credentials
  const response = await fetch(
    `https://api.notion.com/v1/databases/${process.env.NOTION_DB_ID}/query`,
    {
      method: 'POST',
      headers: {
        // process.env means "get this from environment variables"
        // Never hardcoded — always from Vercel's secure storage
        'Authorization': `Bearer ${process.env.NOTION_TOKEN}`,
        'Notion-Version': '2022-06-28',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        // Only return cases where Published checkbox = true
        // Unchecked = still in draft, won't show on site
        filter: {
          property: 'Published',
          checkbox: { equals: true }
        },
        // Newest cases appear first
        sorts: [{ 
          property: 'Date', 
          direction: 'descending' 
        }]
      })
    }
  )

  const data = await response.json()
  
  // Send the cases back to whoever called this
  res.status(200).json(data)
}
