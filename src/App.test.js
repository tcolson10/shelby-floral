import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import fs from 'fs';
import path from 'path';
import App from './App';
import { images, homeGallery, fullGallery, widthsFor, webpPath } from './data/images';
import { PRESS } from './data/site';

beforeAll(() => {
  window.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.scrollTo = () => {};
  Element.prototype.scrollIntoView = () => {};
});

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

test('homepage shows every section', () => {
  renderAt('/');
  expect(screen.getByRole('heading', { level: 1, name: /Shelby Floral/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Featured Weddings/i })).toBeInTheDocument();
  expect(screen.getByText(/Meet the Florist/i)).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /How It Works/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /Let's Create Something Beautiful/i })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: /^Questions$/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Send Inquiry/i })).toBeInTheDocument();
});

test('the PEOPLE feature links to the article', () => {
  renderAt('/');
  const link = screen.getByRole('link', { name: /As featured in PEOPLE/i });
  expect(link).toHaveAttribute('href', PRESS.url);
  expect(link).toHaveAttribute('rel', expect.stringContaining('noopener'));
});

test('old section links such as /about still open the homepage', () => {
  renderAt('/about');
  expect(screen.getByText(/Meet the Florist/i)).toBeInTheDocument();
});

test('an unknown address shows the not-found page', () => {
  renderAt('/no-such-page');
  expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
});

test('/partnerships is gone', () => {
  renderAt('/partnerships');
  expect(screen.getByRole('heading', { name: /Page Not Found/i })).toBeInTheDocument();
});

test('every gallery photo has a description, and each button says which photo it opens', () => {
  renderAt('/full-portfolio');
  const photos = screen.getAllByRole('img');
  expect(photos.length).toBeGreaterThan(10);
  photos.forEach((img) => expect(img).toHaveAttribute('alt', expect.stringMatching(/\w/)));
  const buttons = screen.getAllByRole('button', { name: /^View larger: \w/ });
  // The grid is laid out twice (three columns and two); see Gallery.js.
  expect(buttons).toHaveLength(fullGallery.length * 2);
});

test('photo data is complete: every photo is listed, on disk, and has its smaller copies', () => {
  const publicDir = path.join(__dirname, '..', 'public');
  [...homeGallery, ...fullGallery].forEach((file) => expect(images[file]).toBeDefined());
  expect(new Set(fullGallery).size).toBe(fullGallery.length);
  Object.keys(images).forEach((file) => {
    expect(fs.existsSync(path.join(publicDir, 'images', 'portfolio', file))).toBe(true);
    widthsFor(file).forEach((width) => {
      expect(fs.existsSync(path.join(publicDir, webpPath(file, width)))).toBe(true);
    });
  });
});

test('a header link adds one history entry, so Back works on the first press', () => {
  const pushState = jest.spyOn(window.history, 'pushState');
  const { BrowserRouter } = require('react-router-dom');
  window.history.replaceState(null, '', '/');
  render(
    <BrowserRouter>
      <App />
    </BrowserRouter>
  );
  pushState.mockClear();
  const nav = screen.getByRole('navigation', { name: 'Main' });
  fireEvent.click(nav.querySelector('a[href="/#about"]'));
  expect(pushState).toHaveBeenCalledTimes(1);
  expect(window.location.hash).toBe('#about');
  pushState.mockRestore();
});

test('the menu closes with Escape', () => {
  renderAt('/');
  const button = screen.getByRole('button', { name: /Open menu/i });
  fireEvent.click(button);
  expect(button).toHaveAttribute('aria-expanded', 'true');
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(button).toHaveAttribute('aria-expanded', 'false');
});

test('contact form requires name, email and date', () => {
  renderAt('/');
  expect(screen.getByLabelText(/^Names \*/)).toBeRequired();
  expect(screen.getByLabelText(/^Email \*/)).toBeRequired();
  expect(screen.getByLabelText(/^Event Date \*/)).toBeRequired();
});

describe('sending the inquiry form', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  const fillRequired = () => {
    fireEvent.change(screen.getByLabelText(/^Names \*/), { target: { value: 'Test Bride & Test Groom' } });
    fireEvent.change(screen.getByLabelText(/^Email \*/), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByLabelText(/^Event Date \*/), { target: { value: '2027-06-12' } });
  };

  test('a complete form is sent, then thanks the visitor', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    renderAt('/');
    fillRequired();
    fireEvent.submit(screen.getByRole('button', { name: /Send Inquiry/i }).closest('form'));

    await waitFor(() => expect(screen.getByRole('heading', { name: /Thank You/i })).toBeInTheDocument());
    expect(global.fetch).toHaveBeenCalledTimes(1);
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toMatch(/^https:\/\/formspree\.io\/f\//);
    const sent = Object.fromEntries(options.body.entries());
    expect(sent).toMatchObject({
      fullName: 'Test Bride & Test Groom',
      email: 'test@example.com',
      date: '2027-06-12',
      _subject: 'New Inquiry: Test Bride & Test Groom, June 12, 2027',
    });
  });

  test('a failed send keeps the form and offers the email address', async () => {
    global.fetch = jest.fn().mockResolvedValue({ ok: false, status: 500 });
    renderAt('/');
    fillRequired();
    fireEvent.submit(screen.getByRole('button', { name: /Send Inquiry/i }).closest('form'));
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/Something went wrong/i));
    expect(screen.getByLabelText(/^Names \*/)).toHaveValue('Test Bride & Test Groom');
  });
});

test('FAQ answers open and close', () => {
  renderAt('/');
  const question = screen.getByRole('button', { name: /secure my date/i });
  expect(question).toHaveAttribute('aria-expanded', 'false');
  fireEvent.click(question);
  expect(question).toHaveAttribute('aria-expanded', 'true');
  fireEvent.click(question);
  expect(question).toHaveAttribute('aria-expanded', 'false');
});

test('the photo viewer opens, moves with the arrow keys and closes with Escape', () => {
  renderAt('/full-portfolio');
  fireEvent.click(screen.getAllByRole('button', { name: /^View larger: / })[0]);
  const viewer = screen.getByRole('dialog', { name: /Photo viewer/i });
  expect(viewer).toHaveTextContent(`1 / ${fullGallery.length}`);
  fireEvent.keyDown(window, { key: 'ArrowRight' });
  expect(viewer).toHaveTextContent(`2 / ${fullGallery.length}`);
  fireEvent.keyDown(window, { key: 'Escape' });
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
