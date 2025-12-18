# Academic AI Decision-Support Chatbot - Deployment Guide

## Overview

This guide provides step-by-step instructions for deploying the Academic AI Decision-Support Chatbot to production environments. The system is designed to run on Manus hosting infrastructure with built-in support for OAuth authentication and LLM integration.

## System Requirements

### Minimum Requirements

- **Node.js**: 22.13.0 or higher
- **npm/pnpm**: 10.4.1 or higher
- **Database**: MySQL 8.0+ or TiDB compatible
- **Memory**: 2GB RAM minimum
- **Storage**: 10GB for application and uploads
- **Network**: HTTPS support required

### Recommended Requirements

- **Node.js**: Latest LTS version
- **Database**: MySQL 8.0.32+ or TiDB 7.0+
- **Memory**: 4GB+ RAM
- **Storage**: 50GB+ for scalability
- **CPU**: 2+ cores recommended

## Pre-Deployment Checklist

- [ ] Node.js 22.13.0+ installed
- [ ] MySQL/TiDB database created
- [ ] Manus OAuth credentials obtained
- [ ] Manus Built-in LLM API access configured
- [ ] Environment variables prepared
- [ ] SSL/TLS certificates ready
- [ ] Backup strategy planned

## Environment Configuration

### Required Environment Variables

Create a `.env` file or configure through your hosting platform:

```bash
# Database Configuration
DATABASE_URL=mysql://username:password@host:3306/academic_chatbot

# Authentication
JWT_SECRET=your-secure-random-secret-key-min-32-chars
VITE_APP_ID=your-manus-app-id

# OAuth Configuration
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im

# LLM API Configuration
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-api-key-from-manus

# Frontend Configuration
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im
VITE_FRONTEND_FORGE_API_KEY=your-frontend-api-key

# Application Configuration
VITE_APP_TITLE=Academic AI Assistant
VITE_APP_LOGO=https://your-domain.com/logo.png

# Owner Information
OWNER_NAME=Your Name
OWNER_OPEN_ID=your-manus-open-id
```

### Environment Variable Details

| Variable | Purpose | Example |
|----------|---------|---------|
| DATABASE_URL | MySQL connection string | mysql://user:pass@localhost:3306/db |
| JWT_SECRET | Session cookie signing key | (random 32+ char string) |
| VITE_APP_ID | Manus OAuth application ID | app_xxxxx |
| OAUTH_SERVER_URL | Manus OAuth endpoint | https://api.manus.im |
| VITE_OAUTH_PORTAL_URL | Manus login portal | https://manus.im |
| BUILT_IN_FORGE_API_URL | LLM API endpoint | https://api.manus.im |
| BUILT_IN_FORGE_API_KEY | LLM API authentication | key_xxxxx |

## Deployment Steps

### 1. Database Setup

```bash
# Create database
mysql -u root -p -e "CREATE DATABASE academic_chatbot CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Create database user
mysql -u root -p -e "CREATE USER 'chatbot'@'localhost' IDENTIFIED BY 'secure_password';"
mysql -u root -p -e "GRANT ALL PRIVILEGES ON academic_chatbot.* TO 'chatbot'@'localhost';"
mysql -u root -p -e "FLUSH PRIVILEGES;"

# Update DATABASE_URL in environment
DATABASE_URL=mysql://chatbot:secure_password@localhost:3306/academic_chatbot
```

### 2. Application Setup

```bash
# Clone repository
git clone https://github.com/your-org/academic-chatbot.git
cd academic-chatbot

# Install dependencies
pnpm install

# Configure environment variables
cp .env.example .env
# Edit .env with your configuration

# Push database migrations
pnpm db:push

# Build application
pnpm build
```

### 3. Verification

```bash
# Run tests to verify setup
pnpm test

# Expected output: All tests passing
# Test Files  2 passed (2)
# Tests  14 passed (14)
```

### 4. Production Deployment

#### Option A: Manus Hosting (Recommended)

The system is optimized for Manus hosting with built-in support for:
- OAuth authentication
- LLM API integration
- Database management
- SSL/TLS termination
- Automatic scaling

**Steps:**
1. Push code to your repository
2. Connect repository to Manus hosting
3. Configure environment variables in Manus dashboard
4. Deploy with one click
5. Manus automatically runs `pnpm db:push` and `pnpm build`

#### Option B: Self-Hosted (Docker)

Create `Dockerfile`:

```dockerfile
FROM node:22-alpine

WORKDIR /app

# Install dependencies
COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Copy source
COPY . .

# Build
RUN pnpm build

# Run
EXPOSE 3000
CMD ["pnpm", "start"]
```

Build and run:

```bash
docker build -t academic-chatbot:latest .
docker run -p 3000:3000 \
  -e DATABASE_URL=mysql://... \
  -e JWT_SECRET=... \
  academic-chatbot:latest
```

#### Option C: Traditional Server

```bash
# SSH into server
ssh user@your-server.com

# Install Node.js (if not present)
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install pnpm
npm install -g pnpm

# Clone and setup
git clone https://github.com/your-org/academic-chatbot.git
cd academic-chatbot
pnpm install
pnpm db:push
pnpm build

# Run with PM2 (process manager)
npm install -g pm2
pm2 start "pnpm start" --name academic-chatbot
pm2 save
pm2 startup
```

## Post-Deployment Configuration

### 1. SSL/TLS Certificate

```bash
# Using Let's Encrypt with Certbot
sudo apt-get install certbot python3-certbot-nginx
sudo certbot certonly --standalone -d your-domain.com
```

### 2. Reverse Proxy (Nginx)

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;

    ssl_certificate /etc/letsencrypt/live/your-domain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/your-domain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 3. Monitoring & Logging

```bash
# View application logs
pm2 logs academic-chatbot

# Monitor performance
pm2 monit

# Setup log rotation
pm2 install pm2-logrotate
```

## Database Maintenance

### Regular Backups

```bash
# Daily backup script
#!/bin/bash
BACKUP_DIR="/backups/academic-chatbot"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

mysqldump -u chatbot -p$DB_PASSWORD academic_chatbot > \
  $BACKUP_DIR/academic_chatbot_$TIMESTAMP.sql

# Keep only last 30 days
find $BACKUP_DIR -name "*.sql" -mtime +30 -delete
```

### Database Optimization

```bash
# Optimize tables
mysql -u chatbot -p$DB_PASSWORD academic_chatbot -e \
  "OPTIMIZE TABLE users, sessions, documents, messages;"

# Check table status
mysql -u chatbot -p$DB_PASSWORD academic_chatbot -e \
  "CHECK TABLE users, sessions, documents, messages;"
```

## Performance Optimization

### 1. Database Indexing

```sql
-- Add indexes for common queries
CREATE INDEX idx_sessions_userId ON sessions(userId);
CREATE INDEX idx_documents_sessionId ON documents(sessionId);
CREATE INDEX idx_messages_sessionId ON messages(sessionId);
CREATE INDEX idx_messages_createdAt ON messages(createdAt);
```

### 2. Caching Strategy

- Session data cached in memory
- Document text cached during session
- User authentication cached via session cookie

### 3. Load Balancing

For high-traffic deployments:

```nginx
upstream academic_chatbot {
    server localhost:3000;
    server localhost:3001;
    server localhost:3002;
}

server {
    listen 443 ssl http2;
    location / {
        proxy_pass http://academic_chatbot;
    }
}
```

## Monitoring & Alerts

### Key Metrics to Monitor

| Metric | Threshold | Action |
|--------|-----------|--------|
| Response Time | > 5 seconds | Investigate LLM API |
| Error Rate | > 1% | Check logs |
| Database Connections | > 80% | Scale database |
| Disk Usage | > 80% | Clean old uploads |
| Memory Usage | > 85% | Restart application |

### Health Check Endpoint

```bash
# Add health check (optional)
curl https://your-domain.com/api/health

# Expected response:
# {"status": "ok", "uptime": 3600}
```

## Troubleshooting Deployment

### Issue: Database Connection Failed

```bash
# Verify connection string
mysql -u chatbot -p -h localhost academic_chatbot -e "SELECT 1;"

# Check MySQL service
sudo systemctl status mysql

# Verify credentials in .env
grep DATABASE_URL .env
```

### Issue: OAuth Not Working

```bash
# Verify OAuth credentials
echo $VITE_APP_ID
echo $OAUTH_SERVER_URL

# Check OAuth callback URL matches in Manus dashboard
# Should be: https://your-domain.com/api/oauth/callback
```

### Issue: LLM API Errors

```bash
# Verify API key
echo $BUILT_IN_FORGE_API_KEY

# Test API connectivity
curl -H "Authorization: Bearer $BUILT_IN_FORGE_API_KEY" \
  $BUILT_IN_FORGE_API_URL/health

# Check API rate limits
# Review Manus dashboard for quota usage
```

### Issue: High Memory Usage

```bash
# Check Node.js memory
node --max-old-space-size=4096 dist/index.js

# Monitor memory in PM2
pm2 monit

# Restart application
pm2 restart academic-chatbot
```

## Scaling Considerations

### Horizontal Scaling

For multiple application instances:

1. **Stateless Design**: Each instance can handle any request
2. **Shared Database**: All instances use same database
3. **Load Balancer**: Distribute traffic across instances
4. **Session Persistence**: Database-backed sessions work across instances

### Vertical Scaling

For single instance improvements:

1. **Increase Node.js memory**: `--max-old-space-size=8192`
2. **Database optimization**: Add indexes, optimize queries
3. **Connection pooling**: Increase MySQL max connections
4. **Caching layer**: Add Redis for session caching

## Security Hardening

### 1. Firewall Rules

```bash
# Allow only necessary ports
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP (redirect to HTTPS)
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

### 2. Database Security

```sql
-- Restrict database user
CREATE USER 'chatbot'@'127.0.0.1' IDENTIFIED BY 'password';
GRANT SELECT, INSERT, UPDATE, DELETE ON academic_chatbot.* TO 'chatbot'@'127.0.0.1';
FLUSH PRIVILEGES;

-- Disable remote access
SHOW VARIABLES LIKE 'bind_address';
# Set to 127.0.0.1 in my.cnf
```

### 3. Application Security

```bash
# Enable HTTPS only
# Set in environment: FORCE_HTTPS=true

# Secure cookies
# Already configured in server/_core/cookies.ts

# Rate limiting (add to nginx)
limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
limit_req zone=api burst=20 nodelay;
```

## Maintenance Schedule

| Task | Frequency | Command |
|------|-----------|---------|
| Database backup | Daily | `mysqldump ...` |
| Log rotation | Weekly | `pm2 install pm2-logrotate` |
| Security updates | As needed | `pnpm update` |
| Database optimization | Monthly | `OPTIMIZE TABLE ...` |
| Full system test | Monthly | `pnpm test` |

## Rollback Procedure

If deployment causes issues:

```bash
# Revert to previous version
git revert HEAD
pnpm install
pnpm build
pm2 restart academic-chatbot

# Or restore from backup
git checkout previous-tag
pnpm install
pnpm build
pm2 restart academic-chatbot
```

## Support & Documentation

- **System Documentation**: See `SYSTEM_DOCUMENTATION.md`
- **User Guide**: See `USER_GUIDE.md`
- **API Documentation**: See inline code comments
- **Test Suite**: Run `pnpm test` for verification

## Deployment Checklist

- [ ] Database created and configured
- [ ] Environment variables set
- [ ] Dependencies installed (`pnpm install`)
- [ ] Migrations applied (`pnpm db:push`)
- [ ] Tests passing (`pnpm test`)
- [ ] Build successful (`pnpm build`)
- [ ] Application starts (`pnpm start`)
- [ ] OAuth configured in Manus dashboard
- [ ] LLM API credentials verified
- [ ] SSL/TLS certificate installed
- [ ] Reverse proxy configured
- [ ] Monitoring enabled
- [ ] Backup strategy implemented
- [ ] Security hardening complete
- [ ] Team trained on deployment

---

**Deployment Version:** 1.0.0
**Last Updated:** December 2025
**Status:** Production Ready
