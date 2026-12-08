import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import Alert from '../ui/Alert';
import Button from '../ui/Button';
import Spinner from '../ui/Spinner';
import { DEFAULT_COVER, useFallbackCover } from '../../utils/covers';

const SHELVES = [['reading', 'Reading'], ['want', 'Want to read'], ['finished', 'Finished']];

const ReadingList = () => {
  const [data, setData] = useState(null);
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    const res = await axios.get('/api/reading-list');
    setData(res.data);
    setTarget(res.data.goal.target || '');
  }, []);

  const run = useCallback(async (action) => {
    setError('');
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update your reading list');
    }
  }, [load]);

  useEffect(() => {
    run(async () => {});
  }, [run]);

  if (!data) return error ? <Alert type="error" message={error} autoClose={false} /> : <Spinner />;

  const { entries, goal } = data;
  const percent = goal.target ? Math.min(100, Math.round((goal.finished / goal.target) * 100)) : 0;

  return (
    <div className="reading-list">
      {error && <Alert key={error} type="error" message={error} />}

      <div className="reading-goal">
        <h2>{goal.year} reading goal</h2>
        {goal.target ? (
          <>
            <p><strong>{goal.finished}</strong> of {goal.target} books finished</p>
            <progress max="100" value={percent} aria-label="Reading goal progress" />
          </>
        ) : (
          <p>You have finished {goal.finished} books this year. Set a goal to track your progress.</p>
        )}
        <form onSubmit={(e) => { e.preventDefault(); run(() => axios.put('/api/reading-list/goal', { target })); }}>
          <input
            type="number"
            min="1"
            max="1000"
            required
            className="form-control"
            aria-label="Books to finish this year"
            placeholder="Books this year"
            value={target}
            onChange={(e) => setTarget(e.target.value)}
          />
          <Button type="submit">Save goal</Button>
        </form>
      </div>

      {entries.length === 0 && (
        <div className="empty-state">
          <p>Your reading list is empty.</p>
          <Button to="/books">Find a book</Button>
        </div>
      )}

      {SHELVES.map(([status, label]) => {
        const shelf = entries.filter((entry) => entry.status === status);
        if (!shelf.length) return null;
        return (
          <section key={status}>
            <h3>{label} ({shelf.length})</h3>
            {shelf.map(({ _id, bookId: book }) => (
              <div key={_id} className="shelf-row">
                <img src={book.coverImage || DEFAULT_COVER} alt="" onError={useFallbackCover} />
                <div className="shelf-info">
                  <Link to={`/books/${book._id}`}>{book.title}</Link>
                  <span className="text-muted">{book.author}</span>
                </div>
                <select
                  className="form-control"
                  aria-label={`Status of ${book.title}`}
                  value={status}
                  onChange={(e) => run(() => axios.put(`/api/reading-list/${book._id}`, { status: e.target.value }))}
                >
                  {SHELVES.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
                <button className="btn btn-outline" onClick={() => run(() => axios.delete(`/api/reading-list/${book._id}`))}>
                  Remove
                </button>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
};

export default ReadingList;
