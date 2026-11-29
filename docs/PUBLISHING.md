# Publish a score

[简体中文](PUBLISHING.zh-CN.md) · [Back to LocalTab](../README.md)

**Publish** on the score page publishes the current score to a configured
public GitHub repository, with both MusicXML and a complete paginated PDF.

## Use it

1. Click **Publish**. LocalTab saves pending edits and generates a PDF preview.
2. Check the score, PDF and destination repository, then click **Publish to library**.
3. The success panel provides the public score-page, PDF and MusicXML links.

Publishing creates or updates `scores/<score-name>/score.musicxml`,
`score.pdf` and the score's README, plus `catalog.json` and the English/Chinese
root indexes. New folder names are based on score titles, with a suffix if needed
to distinguish duplicates. Existing published paths stay stable, even if a score
is renamed later. Use the score-page URL on other platforms. GitHub can preview
the PDF without a notation app.

Multi-instrument scores include all parts in both MusicXML and the full-score PDF,
including instruments hidden in the editor. The regular **Print / PDF** action
uses only the currently visible parts.

MusicXML, PDF and indexes are updated in **one commit**. Audio and private project
metadata are not uploaded. Manual score-page notes outside LocalTab's marked
section are retained. A concurrent repository update is preserved and retried;
there is no force push. Retrying a completed preview does not create another commit.

The preview captures one saved revision. If another window edits the score before
publication, regenerate the preview. Ordinary **Save** remains local; it
does not publish automatically. Closing a preview before publishing leaves the
public repository unchanged. The optional feature does not use GitHub Actions.

## One-time server setup

Only the server computer needs these dependencies; LAN clients use their browser.

1. Install [GitHub CLI](https://cli.github.com/) and authenticate with `gh auth login`.
   The account must be able to write contents to the target repository and branch.
2. On Windows, run **Setup-Publishing.cmd** in the LocalTab folder. It uses the
   same Python selection as Start.cmd and installs a complete, project-local set
   of PDF dependencies in `.local/publish-python`.
   On other systems, install into the **same Python environment that runs LocalTab**:

   ```sh
   python -m pip install -r requirements-publish.txt
   ```

3. Install Chrome or Edge on the server. LocalTab uses a separate headless browser
   for export and does not use your signed-in browser profile. Alternatively:

   ```sh
   python -m playwright install chromium
   ```

4. Create a **public** score repository with an initial commit (for example a README),
   and create `.local/publish.json` inside the LocalTab folder:

   ```json
   {
     "repository": "YOUR_GITHUB_USERNAME/LocalTab-Scores",
     "branch": "main"
   }
   ```

5. Restart LocalTab. Click **Publish** on a score to verify setup.

Use `python3` or `py -3` instead of `python` where appropriate. A project-local
installation is also supported: `python -m pip install --upgrade --target
.local/publish-python -r requirements-publish.txt`. When running the Playwright
CLI with this installation, set `PYTHONPATH` to `.local/publish-python` first.
Reinstall after changing the server's Python version. The legacy `.local/python`
location is used only when `.local/publish-python` does not exist.

If PDF preparation reports missing or unavailable dependencies, run
**Setup-Publishing.cmd** again (or repeat the project-local install above), then
stop and restart the running server. The setup check imports the actual PDF API,
so an incomplete or unreadable package no longer appears ready.

Normal GitHub CLI configuration and `GH_CONFIG_DIR` are supported. A locally
installed CLI at `.local/tools/gh/bin/gh.exe` and configuration at
`.local/github-cli/` are also detected. Authentication remains on the server;
tokens are never sent to the browser or included in score commits.

## Storage and troubleshooting

- `.local/publish/drafts/`: local immutable previews and their generated PDFs.
- `.local/publish/state.json`: mapping of local projects to published entries;
  **back this file up along with `library/`** when migrating the installation.
- `.local/publish.json`: destination configuration. All `.local/` content is ignored
  by the code repository's Git configuration.
- Missing dependency/browser: install it on the server, not on the LAN client.
- GitHub authorization/network error: check `gh auth status`, branch permissions
  and network access, then retry. An uncertain response can be retried safely.
- Preview outdated: close the dialog, reload if another client changed the score,
  and regenerate the preview.
- Existing different score at the same path: LocalTab refuses to overwrite an
  unrelated entry. Restore the installation's publishing state when migrating.
  An identical existing MusicXML can be adopted and gain a PDF automatically.
- PDF generation uses the A4 print view, including all instruments, rhythmic TAB
  where applicable, and the renderer's attribution.

As with the existing LAN editor, every device with access to this no-login server
can use its configured publishing feature. Keep the server on your trusted LAN.
