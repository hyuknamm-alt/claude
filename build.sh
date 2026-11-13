#!/bin/sh
cd "$(dirname "$0")"
{ cat src/head.html src/p1.js src/p2.js src/p3.js; printf '</script>\n</body></html>\n'; } > index.html
