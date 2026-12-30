# API on Render

Only the API (`backend/`) runs on Render. The database stays on MonsterASP and the website on Vercel.

## Service settings

| Setting | Value |
|---|---|
| Service type | Web Service |
| Runtime (Language) | Docker |
| Branch | `master` |
| Root Directory | `backend` |
| Dockerfile Path | `./Dockerfile` (relative to the root directory) |
| Docker Command | leave empty |
| Health Check Path | `/api/health` |

`/api/health` does not touch the database, so a short database problem does not make Render restart the API.
Check the database by hand with `/api/health/database`.

## Environment variables

Enter the values in Render only. Never put them in this repository, it is public. Do not set `PORT`: Render does that.

Required:

| Name | Value |
|---|---|
| `ConnectionStrings__DefaultConnection` | The MonsterASP connection string for **remote** access (host `….public.databaseasp.net`, SQL login) |
| `Jwt__SigningKey` | At least 32 random bytes. Not the key from `appsettings.Development.json`, that one is public. Use the live site's key only if sign-ins must work on both servers |
| `Cors__AllowedOrigins__2` | Only for a further website address, without a `/` at the end. `https://quiree.in` and `https://www.quiree.in` are already in `appsettings.json`; `__0` or `__1` would replace one of them |
| `App__FrontendBaseUrl` | `https://www.quiree.in`, used in e-mail links |
| `App__PublicBaseUrl` | The address in **new** QR codes and profile links. It is stored for good at sign-up. Keep `https://quiree.runasp.net` until the final address is decided |
| `Proxy__ClientIpHeader` | `CF-Connecting-IP` |
| `Database__MigrateOnStartup` | `false` |

Only when used:

| Name | Value |
|---|---|
| `Swagger__Enabled` | `true` shows `/swagger` to everyone. Use it for testing, then set `false` |
| `GoogleAuth__ClientId` | Google sign-in |
| `Razorpay__KeyId`, `Razorpay__KeySecret`, `Razorpay__WebhookSecret` | Payments |
| `Smtp__Host`, `Smtp__Port`, `Smtp__UserName`, `Smtp__Password`, `Smtp__FromEmail` | E-mail |

## Images in Cloudflare R2

Render deletes uploaded files at every deploy. With these settings the API keeps images in an R2 bucket instead; their
addresses (`/uploads/...`) stay the same. Set the first four, or none.

| Key | Value |
|---|---|
| `Storage__R2__AccountId` | The Cloudflare account ID |
| `Storage__R2__BucketName` | The bucket's name, for example `quiree-uploads`. It can stay private |
| `Storage__R2__AccessKeyId` | From an R2 API token with *Object Read & Write* for this bucket only |
| `Storage__R2__SecretAccessKey` | From the same token. Secret, shown only once |
| `Storage__R2__ImportFrom` | Optional, normally left out. With `https://quiree.runasp.net`, an image that is not in the bucket yet is copied from there the first time somebody opens it |

## Before going live

1. **Photos.** Render's file system is temporary: uploaded photos disappear at each deploy or restart. Use R2 (above), or add a persistent
   disk (paid plans) with mount path `/app/wwwroot/uploads`, and copy the existing `uploads` folder from MonsterASP to it.
2. **E-mail.** Render's free plan blocks the SMTP ports 25, 465 and 587, so password-reset e-mails are not sent there.
3. **Sleep.** Free services stop after 15 minutes without visitors; the next visit then waits about a minute.
4. **Visitor address.** After the first deploy, check that `Proxy__ClientIpHeader` works: 11 wrong sign-ins within a minute
   from one connection must be refused (429) while a phone on mobile data can still sign in.
5. **Website.** Vercel needs Root Directory `frontend`. The API address is in `frontend/vercel.json`; `VITE_API_URL` in Vercel replaces it.
   The address is built into the website, so deploy again after changing it.
6. **Old address.** Existing QR codes and the mobile app use `https://quiree.runasp.net`. Keep that site running.

## Test the image (needs Docker)

```bash
cd backend
docker build -t quiree-api .
docker run --rm -p 10000:10000 -e PORT=10000 --env-file .env.local quiree-api   # .env.local is ignored by git
curl http://localhost:10000/api/health
```
