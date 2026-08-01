import { NextRequest, NextResponse } from "next/server"

// GET /f/[id].js — Direct Script Tag embed pattern (PRD §11.2).
// Usage: <script src="https://formflow.app/f/84F3H.js"></script>
// The script tag mounts the form right where it's placed on the page, using
// document.currentScript so no extra container div or FormFlow.init() call is needed.
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: rawId } = await params
  const formId = rawId.replace(/\.js$/, "")

  if (!formId) {
    return new NextResponse("console.error('FormFlow: missing form id');", {
      status: 400,
      headers: { "Content-Type": "application/javascript" },
    })
  }

  const host = request.nextUrl.origin

  const script = `
(function () {
  var CURRENT_SCRIPT = document.currentScript;
  function mount() {
    var host = ${JSON.stringify(host)};
    var formId = ${JSON.stringify(formId)};

    function boot() {
      if (!window.customElements || !customElements.get('form-flow')) {
        var loader = document.createElement('script');
        loader.src = host + '/embed.js';
        loader.async = true;
        loader.onload = insert;
        document.head.appendChild(loader);
      } else {
        insert();
      }
    }

    function insert() {
      var el = document.createElement('form-flow');
      el.setAttribute('form', formId);
      el.setAttribute('host', host);
      if (CURRENT_SCRIPT && CURRENT_SCRIPT.parentNode) {
        CURRENT_SCRIPT.parentNode.insertBefore(el, CURRENT_SCRIPT.nextSibling);
      } else {
        document.currentScript && document.currentScript.parentNode
          ? document.currentScript.parentNode.appendChild(el)
          : document.body.appendChild(el);
      }
    }

    boot();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
`.trim()

  return new NextResponse(script, {
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  })
}
