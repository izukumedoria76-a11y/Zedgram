# Security Specification for VibeGrid

## Data Invariants
1. A post MUST have a valid `authorId` matching the authenticated user.
2. Comments and Likes MUST reference a valid `postId`.
3. Private messages can only be read by the sender or the receiver.
4. User profile updates are restricted to the owner (`uid` match).
5. Admins can moderate content (delete posts/comments).
6. Stories expire after 24 hours (enforced by read rules and potentially a cleanup worker, though rules will block stale reads).

## Dirty Dozen Payloads (Targeted Rejections)
1. **Identity Spoofing**: Attempt to create a post with `authorId` of another user.
2. **State Poisoning**: Attempt to set `isAdmin: true` on user registration.
3. **Ghost Post**: Attempt to create a post without `mediaUrl`.
4. **Unauthorized Deletion**: User A attempting to delete Post B (not their own).
5. **Private Message Leak**: User C attempting to read messages between User A and User B.
6. **Follower Inflation**: Attempt to directly increment `followerCount` without joining the subcollection (if atomic increments are guarded).
7. **Junk ID**: Attempt to create a document with an ID containing shell characters.
8. **Story Hijack**: Attempt to update another user's story content.
9. **Stale Story Read**: Attempt to read a story with `expiresAt < now`.
10. **Malicious Comment**: Attempt to post a 1MB comment string.
11. **Shadow Update**: Attempt to update `authorId` of an existing post.
12. **Global Read**: Attempt to list all users' private notifications.

## Permissions Summary
- **Users**: Read: Public. Write: Owner only. Admin can modify `isAdmin`.
- **Posts**: Read: Public (if account public). Create/Update: Owner only. Delete: Owner or Admin.
- **Comments**: Read: Public. Create: Authenticated. Update/Delete: Owner or Post Owner or Admin.
- **Likes**: Read: Public. Create/Delete: Authenticated (User ID must match path).
- **Stories**: Read: Authenticated + within 24h. Create/Delete: Owner.
- **Messages**: Read/Write: Participant (Sender/Receiver) only.
- **Notifications**: Read/Delete: Owner only.
