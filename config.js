// The website's settings. Nothing here is secret: a Google client ID and a web app address are public by design.
window.SPENTORY = {
  // Google Cloud > Clients > Web application. Turns on the "Continue with Google" pop-up.
  googleClientId: "",
  // The Apps Script web app address that writes to your Google Sheet. Until it is set, the site asks nobody for an email.
  collectUrl: "https://script.google.com/macros/s/AKfycbxpg5xRHGf-AjfY9Z5ZC6NGoEUVQJIs20IzIopAXY-fjl3cqewy-eFkJyUrmBcwZmIm/exec",
  // Set to true after you press "Publish app" in Google Cloud > Audience. Before that, only your test users can connect Drive.
  driveReady: false,
  // Shown on the privacy page, for people who want their email removed.
  contactEmail: "",
};
