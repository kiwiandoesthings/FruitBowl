import { h, render } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';
import api, { localDatetime } from "../scripts/common.ts";
import cssStyles from "../styles/styles.css?inline";

export default function BlogViewer({ blogID }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(false);
    const [totalPosts, setTotalPosts] = useState(0);
    const [loadedCount, setLoadedCount] = useState(0);
    const [status, setStatus] = useState({ visible: false, isError: false, message: "" });
    const lastPostIDRef = useRef(0);

    useEffect(() => {
        async function init() {
            let infoResponse = await api(undefined, "blogs", blogID, {}, "GET", undefined);

            if (!infoResponse.error) {
                setTotalPosts(infoResponse.data.totalPosts);
            } else {
                displayStatus(true, "Could not get your blog info.");
            }

            loadPosts();
		}

        init();
    }, [blogID]);

    async function loadPosts() {
        if (loading) {
            return;
        }

        setLoading(true);
        let lastID = lastPostIDRef.current;
        let response = await api(undefined, "blogs", blogID + "/posts", { lastPostID: lastID, amount: 10 }, "GET", undefined);
        
        if (response.error) {
            displayStatus(true, "Error loading posts: " + response.data);
            setLoading(false);
            return;
        }

        if (response.data && response.data.length > 0) {
            setPosts(prev => [...prev, ...response.data]);
            lastPostIDRef.current = response.data[response.data.length - 1].id;
            setLoadedCount(prev => prev + response.data.length);
        }

        setLoading(false);
    }

    function displayStatus(isError, message) {
        setStatus({ visible: true, isError, message });
        if (isError) {
            console.error(message);
        } else {
            console.log(message);
        }
    }

    let nextStart = loadedCount + 1;
    let nextEnd = Math.min(loadedCount + 10, totalPosts);
    let showButton = loadedCount < totalPosts;

    return (
        <>
            <span id="blog-status" style={{display: status.visible ? "inherit" : "none", color: status.isError ? "rgb(255, 0, 0)" : "rgb(0, 255, 0)"}}>{status.message}</span>
            <div id="blog-area">
                {posts.map((post) => (
                    <div className="blog-post" key={post.id}>
                        <div className="blog-header">
                            <p className="blog-title">{post.title}</p>
                            <p className="blog-date">{localDatetime(post.createdAt)}</p>
                        </div>
                        <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.formattedContent }} />
                        <details className="blog-summary">
                            <summary className="blog-summary-label">Summary</summary>
                            <p className="blog-summary-content">{post.summary}</p>
                        </details>
                        {post.isEditable && (
                            <>
                                <hr/>
                                <div className="blog-actions"></div>
                            </>
                        )}
                    </div>
                ))}

                {showButton && (
                    <button id="blog-load-button" onClick={loadPosts}>
                        {"Load " + nextStart + "-" + nextEnd + "/" + totalPosts + " posts"}
                    </button>
                )}
            </div>
        </>
    );
}

const scriptTag = document.currentScript;
const blogID = scriptTag?.getAttribute("data-blog-id");

const blogViewer = document.createElement("div");
blogViewer.id = "blog-viewer";
scriptTag.parentNode.insertBefore(blogViewer, scriptTag);

const shadow = blogViewer.attachShadow({mode: "open"});

const stylesheetPath = scriptTag?.getAttribute("data-stylesheet");
if (stylesheetPath) {
	const linkElement = document.createElement("link");
	linkElement.rel = "stylesheet";
    linkElement.href = stylesheetPath;
    shadow.appendChild(linkElement);
} else {
	if (cssStyles) {
		const styleElement = document.createElement("style");
		styleElement.textContent = cssStyles;
		shadow.appendChild(styleElement);
	}
}

const rootElement = document.createElement("div");
shadow.appendChild(rootElement);

render(<BlogViewer blogID={blogID} />, rootElement);