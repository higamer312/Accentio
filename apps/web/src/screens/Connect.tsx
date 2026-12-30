import { useState } from 'react';
import {
  type Connection, ConnectionError, forgetConnection, isRemembered, listModels, openRouterAddress, saveConnection, type Service, SERVICES,
} from '../coach/connection.ts';

/** Chooses which AI answers. Practice works without any of this. */
export function Connect({ current, onDone }: { current: Connection | null; onDone: (c: Connection | null) => void }) {
  const [service, setService] = useState<Service>(current?.service ?? 'openrouter');
  const [address, setAddress] = useState(current?.address ?? SERVICES.openrouter.address);
  const [key, setKey] = useState(current?.key ?? '');
  const [model, setModel] = useState(current?.model ?? SERVICES.openrouter.model);
  const [remember, setRemember] = useState(isRemembered);
  const [models, setModels] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const { keyPage } = SERVICES[service];
  const connection: Connection = { service, address: address.trim(), key: key.trim(), model: model.trim() };

  const choose = (s: Service) => {
    setService(s);
    setAddress(SERVICES[s].address);
    setModel(SERVICES[s].model);
    setKey(current?.service === s ? current.key : '');
    setModels([]);
    setMessage('');
  };
  const find = async () => {
    setMessage('Looking…');
    try {
      const found = await listModels(connection);
      setModels(found);
      if (!connection.model && found[0]) setModel(found[0]);
      setMessage(found.length ? `Connected. ${found.length} models to choose from.` : 'Connected, but it lists no models. Type the name.');
    } catch (error) {
      setMessage(error instanceof ConnectionError ? error.message : 'Could not connect.');
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); saveConnection(connection, remember); onDone(connection); }}>
      <p>The coach runs on an AI you choose. The daily session works without one.</p>
      <label className="field">Which AI?
        <select value={service} onChange={(e) => choose(e.target.value as Service)}>
          {(Object.keys(SERVICES) as Service[]).map((s) => <option key={s} value={s}>{SERVICES[s].name}</option>)}
        </select>
      </label>
      <p className="small">{SERVICES[service].pays}.</p>

      {service === 'openrouter' && !key && (
        <>
          <button className="main" type="button" onClick={async () => { location.href = await openRouterAddress(); }}>Connect with OpenRouter</button>
          <p>You sign in on their site, and no key needs copying. It starts on their free models, with a suggested limit of $5.</p>
          <p className="small">Free models may store what you send. Leave out private details.</p>
        </>
      )}
      {service === 'local' && (
        <p className="small">
          Works with Ollama, LM Studio and similar tools on this computer. Ollama must allow this site: start it
          with <code>OLLAMA_ORIGINS={location.origin}</code>. Safari may block the connection, so use Chrome or Firefox. Small models give weaker advice.
        </p>
      )}
      {(service === 'local' || service === 'other') && (
        <label className="field">Address
          <input type="url" required value={address} placeholder="https://example.com/v1" onChange={(e) => setAddress(e.target.value)} />
        </label>
      )}
      <label className="field">{service === 'local' ? 'Key (usually empty)' : service === 'openrouter' ? 'Or paste a key' : 'Key'}
        <input type="password" autoComplete="off" required={service !== 'local' && service !== 'other'} value={key} onChange={(e) => setKey(e.target.value)} />
      </label>
      {keyPage && <p className="small"><a href={keyPage} target="_blank" rel="noreferrer">Get a key</a>. A chat subscription does not include one.</p>}
      <label className="field">Model
        <input required list="models" value={model} onChange={(e) => setModel(e.target.value)} />
        <datalist id="models">{models.map((m) => <option key={m} value={m} />)}</datalist>
      </label>
      <button type="button" onClick={() => void find()}>Test and list models</button>
      <p role="status">{message}</p>
      <label className="check">
        <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        Remember the key in this browser
      </label>
      <p className="small">
        The key goes only to the service above. If you do not tick this, it is forgotten when you close the tab. Do not
        tick it on a shared computer. Backups never include it.
      </p>
      <div className="row">
        <button className="main" type="submit">Use this AI</button>
        {current && <button type="button" onClick={() => onDone(current)}>Cancel</button>}
        {current && <button type="button" className="plain" onClick={() => { forgetConnection(); onDone(null); }}>Disconnect and forget the key</button>}
      </div>
    </form>
  );
}
