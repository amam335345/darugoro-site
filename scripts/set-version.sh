#!/bin/bash
# 配布ページに出す「最新の版と公開日」を書き換える（AMA-345）。
# 使い方: scripts/set-version.sh 1.3.2 2026-12-20
# リリースを公開したあとに実行して、main にコミットする。
set -euo pipefail
cd "$(dirname "$0")/.."
version="${1:?版の番号（例: 1.3.2）}"
date="${2:?公開日（例: 2026-12-20）}"
[[ "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "版の番号は x.y.z で書きます: $version" >&2; exit 1; }
[[ "$date" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "日付は YYYY-MM-DD で書きます: $date" >&2; exit 1; }
for f in index.html en/index.html; do
  sed -E -i '' \
    -e "s|<span class=\"ver\">[^<]*</span>|<span class=\"ver\">$version</span>|" \
    -e "s|<time class=\"ver-date\" datetime=\"[^\"]*\">[^<]*</time>|<time class=\"ver-date\" datetime=\"$date\">$date</time>|" \
    -e "s|\"softwareVersion\": \"[^\"]*\"|\"softwareVersion\": \"$version\"|" \
    -e "s|\"dateModified\": \"[^\"]*\"|\"dateModified\": \"$date\"|" "$f"
done
sed -E -i '' -e "s|^- Latest version: .*|- Latest version: $version (released $date)|" llms.txt
sed -E -i '' -e "s|<lastmod>[^<]*</lastmod>|<lastmod>$date</lastmod>|" sitemap.xml
grep -c "$version" index.html en/index.html llms.txt
