# Deployment

This site is deployed by GitHub Actions whenever a commit is pushed to `trunk`.

## GitHub Secrets

Create these repository secrets in GitHub:

- `SSH_HOST`: server hostname or IP that hosts `https://apssd.scrum.pt/`
- `SSH_USER`: SSH username with write access to the website folder
- `SSH_KEY`: private SSH key for that user
- `DEPLOY_PATH`: absolute folder path on the server where the website files live
- `SSH_PORT`: optional SSH port, only needed if it is not `22`

GitHub path:

`Settings -> Secrets and variables -> Actions -> New repository secret`

## How It Works

On every push to `trunk`, `.github/workflows/deploy.yml` checks out the repository and copies the static site files to the server using `rsync` over SSH.

You can also run it manually from:

`Actions -> Deploy website -> Run workflow`
