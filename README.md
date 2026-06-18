# API Gateway — Kong + Docker Compose

A local sandbox demonstrating an API gateway pattern using [Kong](https://konghq.com/) in DB-less (declarative) mode in front of two simple Node.js services.

## Architecture

```
Client
  │
  ▼ :3003
Kong Gateway  ──── /users  ──► users-service  :3001
              ──── /orders ──► orders-service :3002
```

## Services

| Service | Port | Description |
|---|---|---|
| `users-service` | 3001 | Returns a list of users |
| `orders-service` | 3002 | Returns a list of orders (protected by API key) |
| `kong` | 3003 | Gateway — single entry point for clients |

## Running

```bash
docker compose up --build
```

## Routes

### Users (public)

```bash
curl http://localhost:3003/users
curl http://localhost:3003/users/1
```

### Orders (requires API key)

```bash
curl -H "apiKey: token_secreto_123" http://localhost:3003/orders
curl -H "apiKey: token_secreto_123" http://localhost:3003/orders/1

# Filter by user
curl -H "apiKey: token_secreto_123" "http://localhost:3003/orders?userId=1"
```

Missing or invalid key returns:
```json
{ "message": "No API key found in request" }
```

## Kong configuration (`kong.yml`)

Kong runs in declarative mode (`KONG_DATABASE=off`). All config lives in `kong.yml`:

- **key-auth plugin** — protects `/orders`; API keys are defined under `consumers`
- **request-transformer plugin** — forwards client headers to the upstream (e.g. `x-company-id`)

### Forwarding a custom client header

Use bracket notation for hyphenated header names in the template:

```yaml
- name: request-transformer
  config:
    add:
      headers:
        - "X-Company-Id:$(headers['x-company-id'])"
```

> Dot notation (`$(headers.x-company-id)`) fails because Lua interprets `-` as subtraction.

### Injecting consumer data into headers

The `request-transformer` template sandbox does not expose consumer data. Use the `post-function` plugin instead:

```yaml
- name: post-function
  config:
    access:
      - |
        local consumer = kong.client.get_consumer()
        if consumer then
          kong.service.request.set_header("X-User-Name", consumer.username)
        end
```

Kong also auto-injects `X-Consumer-Username`, `X-Consumer-ID`, and `X-Consumer-Custom-ID` on every authenticated request.
