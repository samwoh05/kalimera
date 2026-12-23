# Link the planner to your profile

The planner uses Firebase, a Google service, for sign-in and for storing your plan. The free Spark plan is enough and needs no card. This takes about ten minutes, once.

1. Open https://console.firebase.google.com and choose **Create a project**. Name it `kalimera`. You can turn Google Analytics off.
2. **Turn on sign-in.** Open **Authentication** > **Get started** > **Sign-in method** > **Google**. Enable it, choose a support email and save.
3. **Allow the website.** In **Authentication** > **Settings** > **Authorized domains**, add `samwoh05.github.io`. To test with Live Server, open it as `localhost`, not `127.0.0.1`.
4. **Create the store.** Open **Firestore Database** > **Create database**, choose a location near you and start in **production mode**.
5. **Protect it.** In Firestore's **Rules** tab, replace everything with the contents of `firestore.rules` and press **Publish**.
6. **Copy the settings.** Open **Project settings** > **Your apps** > the web icon `</>`, register an app, and copy `apiKey`, `authDomain`, `projectId` and `appId` into `js/firebase-config.js`. Push the change.

Then open the website on each device, go to **Settings** > **Profile** and sign in with the same Google account.

The values in step 6 are meant to be public. The rules in step 5 keep each plan private to its owner. As the project's owner, you can see stored plans in the Firebase console.

## Only let yourself sign in
The website is public, so anyone could sign in and store a plan of their own in your project. To prevent that, sign in once, copy your **User UID** from **Authentication** > **Users**, and in the Rules tab change `request.auth.uid == uid` to `request.auth.uid == uid && uid == 'YOUR-UID'`.
