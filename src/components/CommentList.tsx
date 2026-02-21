import { useState, useEffect } from "react";
import type { LinearClient } from "@linear/sdk";
import { useAppContext } from "../hooks/useAppContext.ts";
import { colors } from "../lib/colors.ts";
import { relativeDate } from "../lib/format.ts";

interface Comment {
  id: string;
  body: string;
  createdAt: Date;
  user: { displayName: string } | null;
}

interface CommentListProps {
  readonly issueId: string;
  readonly expanded: boolean;
}

export function CommentList({ issueId, expanded }: CommentListProps) {
  const { client } = useAppContext();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);

  // Lazy-load comments when expanded
  useEffect(() => {
    if (!expanded) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const issue = await client.issue(issueId);
        const conn = await issue.comments();
        const loaded: Comment[] = [];
        for (const c of conn.nodes) {
          const user = await c.user;
          loaded.push({
            id: c.id,
            body: c.body,
            createdAt: c.createdAt,
            user: user ? { displayName: user.displayName } : null,
          });
        }
        if (!cancelled) setComments(loaded);
      } catch {
        // Silently handle - comments are non-critical
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    load();
    return () => { cancelled = true; };
  }, [client, issueId, expanded]);

  if (!expanded) {
    return (
      <text fg={colors.textDim}>
        Press c to show comments
      </text>
    );
  }

  if (loading) {
    return <text fg={colors.textDim}>Loading comments...</text>;
  }

  if (comments.length === 0) {
    return <text fg={colors.textDim}>No comments</text>;
  }

  return (
    <box flexDirection="column" gap={1}>
      <text fg={colors.accent}>
        <strong>Comments ({comments.length})</strong>
      </text>
      {comments.map((comment) => (
        <box key={comment.id} flexDirection="column">
          <box flexDirection="row" gap={1}>
            <text fg={colors.info}>
              {comment.user?.displayName ?? "Unknown"}
            </text>
            <text fg={colors.textDim}>
              {relativeDate(comment.createdAt)}
            </text>
          </box>
          <text fg={colors.text}>{comment.body}</text>
        </box>
      ))}
    </box>
  );
}
