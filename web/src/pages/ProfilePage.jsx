import { useEffect, useRef, useState } from 'react';
import Avatar from '../components/Avatar.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { getMe } from '../graphql/auth.js';
import {
  followUser,
  getMyFollowers,
  getMyFollowing,
  unfollowUser,
  updateMyProfile,
} from '../graphql/profile.js';
import '../styles/profile.css';

const TABS = [
  { id: 'followers', label: 'Followers', empty: 'Nobody follows you yet.' },
  { id: 'following', label: 'Following', empty: 'You are not following anyone yet.' },
];

const UNREACHABLE = 'Could not reach the server. Please try again in a moment.';

function getSaveErrorMessage({ code }) {
  switch (code) {
    case 'BAD_USER_INPUT':
      return 'Check your details and make sure the display name is filled in.';
    case 'NOT_FOUND':
      return 'Your profile could not be found.';
    case 'NETWORK_ERROR':
    case 'HTTP_ERROR':
      return UNREACHABLE;
    default:
      return 'Your changes were not saved. Please try again.';
  }
}

function getChanges(draft, profile) {
  const changes = {};

  for (const [field, value] of Object.entries(draft)) {
    const saved = profile[field] ?? null;
    const next = value.trim() || null;

    if (value !== (saved ?? '') && next !== saved) {
      changes[field] = next;
    }
  }

  return changes;
}

function validate(changes) {
  if (changes.displayName === null) {
    return 'Enter a display name.';
  }

  if (changes.imageUrl && !/^https?:\/\/\S+$/i.test(changes.imageUrl)) {
    return 'Enter a full image address that starts with http:// or https://.';
  }

  return '';
}

function ProfileForm({ profile, onSave, onCancel }) {
  const [draft, setDraft] = useState({
    displayName: profile.displayName,
    city: profile.city ?? '',
    bio: profile.bio ?? '',
    imageUrl: profile.imageUrl ?? '',
  });
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const firstFieldRef = useRef(null);

  useEffect(() => firstFieldRef.current.focus(), []);

  function handleChange({ target: { name, value } }) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSaving) return;

    const changes = getChanges(draft, profile);
    const validationError = validate(changes);
    setError(validationError);
    if (validationError) return;

    if (Object.keys(changes).length === 0) {
      onCancel();
      return;
    }

    setIsSaving(true);

    try {
      await onSave(changes);
    } catch (requestError) {
      setError(getSaveErrorMessage(requestError));
      setIsSaving(false);
    }
  }

  return (
    <form id="profile-form" className="profile-form" aria-label="Edit profile" onSubmit={handleSubmit}>
      <div className="profile-field">
        <label htmlFor="displayName">Display name</label>
        <input
          ref={firstFieldRef}
          id="displayName"
          name="displayName"
          autoComplete="nickname"
          required
          value={draft.displayName}
          onChange={handleChange}
        />
      </div>

      <div className="profile-field">
        <label htmlFor="city">City</label>
        <input
          id="city"
          name="city"
          autoComplete="address-level2"
          value={draft.city}
          onChange={handleChange}
        />
      </div>

      <div className="profile-field profile-field-wide">
        <label htmlFor="bio">About you</label>
        <textarea id="bio" name="bio" rows="3" value={draft.bio} onChange={handleChange} />
      </div>

      <div className="profile-field profile-field-wide">
        <label htmlFor="imageUrl">Profile image address</label>
        <input
          id="imageUrl"
          name="imageUrl"
          inputMode="url"
          autoComplete="off"
          aria-describedby="imageUrl-hint"
          value={draft.imageUrl}
          onChange={handleChange}
        />
        <p id="imageUrl-hint">A link to a picture. Leave it empty to show your initials.</p>
      </div>

      {error && <p className="profile-error profile-field-wide" role="alert">{error}</p>}

      <div className="profile-actions profile-field-wide">
        <button type="submit" className="profile-button profile-button-main" disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save profile'}
        </button>
        <button type="button" className="profile-button" disabled={isSaving} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function PeopleList({ people, followingIds, pendingId, onToggle }) {
  return (
    <ul className="people">
      {people.map((person) => {
        const name = person.profile?.displayName ?? 'Velora user';
        const isFollowing = followingIds.has(person.id);

        return (
          <li key={person.id}>
            <Avatar name={name} imageUrl={person.profile?.imageUrl} />
            <div className="people-name">
              {name}
              <p>{person.profile?.bio || person.profile?.city}</p>
            </div>
            <button
              type="button"
              className="profile-button people-toggle"
              aria-label={isFollowing ? `Following ${name}, unfollow` : `Follow ${name}`}
              aria-disabled={pendingId !== null}
              data-following={isFollowing}
              onClick={() => onToggle(person, isFollowing)}
            >
              {isFollowing ? 'Following' : 'Follow'}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function LoadError({ children, onRetry }) {
  return (
    <div role="alert">
      <p>{children}</p>
      <button type="button" className="profile-button" onClick={onRetry}>Try again</button>
    </div>
  );
}

export default function ProfilePage() {
  const { user, token, updateProfile } = useAuth();
  const [profileStatus, setProfileStatus] = useState('loading');
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');

  const [peopleStatus, setPeopleStatus] = useState('loading');
  const [peopleAttempt, setPeopleAttempt] = useState(0);
  const [people, setPeople] = useState({ followers: [], following: [] });
  const [activeTab, setActiveTab] = useState('followers');
  const [pendingId, setPendingId] = useState(null);
  const [followError, setFollowError] = useState('');

  const editButtonRef = useRef(null);
  const panelRef = useRef(null);
  const tabRefs = useRef({});

  useEffect(() => {
    let ignore = false;

    getMe(token)
      .then((me) => {
        if (ignore) return;
        updateProfile(me.profile);
        setProfileStatus(me.profile ? 'ready' : 'missing');
      })
      .catch(() => {
        if (!ignore) setProfileStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [token, updateProfile, profileAttempt]);

  useEffect(() => {
    let ignore = false;

    Promise.all([getMyFollowers(token), getMyFollowing(token)])
      .then(([followers, following]) => {
        if (ignore) return;
        setPeople({ followers, following });
        setPeopleStatus('ready');
      })
      .catch(() => {
        if (!ignore) setPeopleStatus('error');
      });

    return () => {
      ignore = true;
    };
  }, [token, peopleAttempt]);

  function retryProfile() {
    setProfileStatus('loading');
    setProfileAttempt((attempt) => attempt + 1);
  }

  function retryPeople() {
    setPeopleStatus('loading');
    setPeopleAttempt((attempt) => attempt + 1);
  }

  function toggleEditing() {
    setMessage('');
    setIsEditing((current) => !current);
  }

  function closeForm() {
    setIsEditing(false);
    editButtonRef.current?.focus();
  }

  async function saveProfile(changes) {
    updateProfile(await updateMyProfile(changes, token));
    setMessage('Your profile was updated.');
    closeForm();
  }

  async function toggleFollow(person, isFollowing) {
    if (pendingId !== null) return;

    setPendingId(person.id);
    setFollowError('');

    try {
      await (isFollowing ? unfollowUser : followUser)(person.id, token);
      setPeople(({ followers, following }) => ({
        followers,
        following: isFollowing
          ? following.filter(({ id }) => id !== person.id)
          : [...following, person],
      }));

      // The row and its focused button are removed from this list
      if (isFollowing && activeTab === 'following') panelRef.current?.focus();
    } catch ({ code }) {
      setFollowError(
        code === 'NETWORK_ERROR' || code === 'HTTP_ERROR'
          ? UNREACHABLE
          : 'That did not work. The list now shows the latest information.',
      );
    }

    try {
      const following = await getMyFollowing(token);
      setPeople((current) => ({ ...current, following }));
    } catch {
      // Keep the list already on screen
    }

    setPendingId(null);
  }

  function selectTab(id) {
    setActiveTab(id);
    setFollowError('');
  }

  function handleTabKeyDown(event) {
    const index = TABS.findIndex(({ id }) => id === activeTab);
    const target = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];

    if (target === undefined) return;

    event.preventDefault();
    selectTab(TABS[target].id);
    tabRefs.current[TABS[target].id].focus();
  }

  const { profile } = user;
  const activePeople = people[activeTab];
  const count = (list) => (peopleStatus === 'ready' ? list.length : '–');

  return (
    <div className="profile">
      <section className="profile-card" aria-label="Profile details">
        {profileStatus === 'loading' && <p role="status">Loading your profile…</p>}
        {profileStatus === 'error' && (
          <LoadError onRetry={retryProfile}>Your profile did not load.</LoadError>
        )}
        {profileStatus === 'missing' && (
          <LoadError onRetry={retryProfile}>Your profile could not be found.</LoadError>
        )}

        {profileStatus === 'ready' && (
          <>
            <div className="profile-summary">
              <Avatar
                className="avatar-large"
                name={profile.displayName}
                imageUrl={profile.imageUrl}
              />
              <div className="profile-about">
                <h1>{profile.displayName}</h1>
                <p>{profile.bio || 'You have not added a bio yet.'}</p>
              </div>
              <button
                ref={editButtonRef}
                type="button"
                className="profile-button"
                aria-expanded={isEditing}
                aria-controls={isEditing ? 'profile-form' : undefined}
                onClick={toggleEditing}
              >
                Edit profile
              </button>
            </div>

            {isEditing && (
              <ProfileForm profile={profile} onSave={saveProfile} onCancel={closeForm} />
            )}

            <p className="profile-message" role="status">{message}</p>

            <dl className="profile-facts">
              <div>
                <dt>City</dt>
                <dd>{profile.city || 'Not added'}</dd>
              </div>
              <div>
                <dt>Followers</dt>
                <dd>{count(people.followers)}</dd>
              </div>
              <div>
                <dt>Following</dt>
                <dd>{count(people.following)}</dd>
              </div>
            </dl>
          </>
        )}
      </section>

      <section className="profile-card profile-people" aria-label="Connections">
        <div className="profile-tabs" role="tablist" aria-label="Connections">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              ref={(element) => {
                tabRefs.current[id] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={activeTab === id}
              aria-controls="people-panel"
              tabIndex={activeTab === id ? 0 : -1}
              onClick={() => selectTab(id)}
              onKeyDown={handleTabKeyDown}
            >
              {label}
            </button>
          ))}
        </div>

        <div
          ref={panelRef}
          id="people-panel"
          role="tabpanel"
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={-1}
        >
          {followError && <p className="profile-error" role="alert">{followError}</p>}

          {peopleStatus === 'loading' && <p role="status">Loading people…</p>}
          {peopleStatus === 'error' && (
            <LoadError onRetry={retryPeople}>Your followers did not load.</LoadError>
          )}
          {peopleStatus === 'ready' && activePeople.length === 0 && (
            <p className="profile-empty">{TABS.find(({ id }) => id === activeTab).empty}</p>
          )}
          {peopleStatus === 'ready' && activePeople.length > 0 && (
            <PeopleList
              people={activePeople}
              followingIds={new Set(people.following.map(({ id }) => id))}
              pendingId={pendingId}
              onToggle={toggleFollow}
            />
          )}
        </div>
      </section>
    </div>
  );
}
