# Support tickets

Email to your server's support addresses becomes tickets in the website's **Staff panel → Tickets**, where staff
answer them. Replies go back by email, and the player's answer joins the same ticket.

## The addresses

| Address | Category | Who handles it |
|---|---|---|
| `support@` | General support | Support Team (`spt` group) |
| `accounts@` | Account support | GMT |
| `appeal-review@` | Appeal review | GMT |
| `abuse@` | Abuse reports | administrators, developers |
| `privacy@` | Privacy requests | administrators, developers |
| `dmca@` | DMCA requests | administrators, developers |
| `tournaments@` | Tournaments | Tournament Committee (`tc` group) |

Administrators and developers see every category. `accounts@` is also the address the website shows for account
problems.

All of them are **aliases of one mailbox**, on your domain without `osu.` (`TICKETS_MAIL_DOMAIN` changes that). Mail
to an address that isn't set up as an alias bounces, so create all seven at your mail provider.

## Setting it up

You need a mail provider that gives you SMTP (for replies, the `MAIL_*` settings) and IMAP (to read the mailbox). In
`osu-web.env`:

```ini
MAIL_DRIVER=smtp
MAIL_HOST=smtp.example-provider.com
MAIL_PORT=587
MAIL_ENCRYPTION=tls
MAIL_USERNAME=noreply@example.com
MAIL_PASSWORD=...
MAIL_ADDRESS=noreply@example.com

TICKETS_IMAP_HOST=imap.example-provider.com
```

Then `docker compose up -d`.

The IMAP login is the SMTP one unless you set `TICKETS_IMAP_USERNAME` and `TICKETS_IMAP_PASSWORD`.
`TICKETS_IMAP_PORT` (993, TLS) and `TICKETS_IMAP_FOLDER` (`INBOX`) rarely need changing.

## How it behaves

- Every minute, the website reads new mail. An email to a ticket address becomes a new ticket with an automatic
  reply, or joins the ticket its subject names (`[Ticket #12]`, from the same sender; a closed ticket reopens).
- The mailbox is opened read-only: nothing is marked read or moved, so you can keep using it in webmail.
- The first run only notes the newest message: mail from then on becomes tickets.
- Bounces, automatic replies and mail from your own addresses are skipped.
- Staff see the whole email as text, without attachments or the quoted earlier messages.

Staff can reply, add notes only staff see, take a ticket or add other handlers, move it to another category, close it
with a reason and reopen it. Replies go out from the ticket's address, signed "<your server's name> support".

`TICKETS_ENABLED=false` stops reading the mailbox.
