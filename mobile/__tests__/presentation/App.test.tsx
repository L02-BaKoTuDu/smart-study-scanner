import { StrictMode } from 'react';
import { Text } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import App from '../../App';
import { createApplication, type ApplicationGraph } from '../../src/bootstrap/createApplication';
import { deferred } from '../../test-support/testing/deferred';

jest.mock('../../src/bootstrap/createApplication',() => ({ createApplication:jest.fn() }));
jest.mock('../../src/bootstrap/monitoring',() => ({ appMonitoring:{ catalog:{} as ApplicationGraph['catalog'],telemetry:{ emit:jest.fn() } } }));
function graph():ApplicationGraph {
  return { library:{ commands:{ save:jest.fn(),getSaveOutcome:jest.fn() },management:{ edit:jest.fn(),delete:jest.fn() },queries:{ get:jest.fn(),list:jest.fn(),subjects:jest.fn(),search:jest.fn(),uncategorizedCount:jest.fn() },subjects:{ create:jest.fn(),rename:jest.fn(),delete:jest.fn() },subjectQueries:{ get:jest.fn() },subscribe:jest.fn(() => jest.fn()) },
    catalog:{} as ApplicationGraph['catalog'],telemetry:{ emit:jest.fn() },monotonic:{ nowMs:() => 0 },images:{ lease:jest.fn() },copyText:jest.fn(),search:{ documents:{ execute:jest.fn() } as unknown as ApplicationGraph['search']['documents'], subjectQueries:{ get:jest.fn() } },retryOcr:jest.fn(),ocr:{ engine:{ descriptor:{ id:'placeholder-unavailable' },recognize:jest.fn() } },capture:{ batch:{} as ApplicationGraph['capture']['batch'],create:jest.fn(),cleanup:jest.fn(),dispose:jest.fn() },dispose:jest.fn(async () => undefined) };
}
test('root shows honest loading, then supplies the initialized graph without a network dependency',async () => {
  const pending=deferred<ApplicationGraph>(), ready=graph(); jest.mocked(createApplication).mockReturnValueOnce(pending.promise);
  await render(<App><Text>Available routes</Text></App>);
  expect(screen.getByText('Opening your library')).toBeVisible();
  await act(async () => pending.resolve(ready));
  expect(await screen.findByText('Available routes')).toBeVisible();
});
test('startup failure preserves safe wording and a real retry',async () => {
  jest.mocked(createApplication).mockRejectedValueOnce(new Error('private path sentinel')).mockResolvedValueOnce(graph());
  await render(<App><Text>Library ready</Text></App>);
  expect(await screen.findByText("Couldn't open your library")).toBeVisible(); expect(screen.queryByText('private path sentinel')).toBeNull();
  await fireEvent.press(screen.getByRole('button',{ name:'Try again' }));
  expect(await screen.findByText('Library ready')).toBeVisible(); expect(createApplication).toHaveBeenCalledTimes(2);
});
test('StrictMode effect replay initializes once and final unmount disposes the graph',async () => {
  const ready=graph(); jest.mocked(createApplication).mockResolvedValue(ready);
  const view=await render(<StrictMode><App><Text>Ready</Text></App></StrictMode>);
  expect(await screen.findByText('Ready')).toBeVisible(); expect(createApplication).toHaveBeenCalledTimes(1);
  await view.unmount(); await act(async () => { await Promise.resolve(); });
  expect(ready.dispose).toHaveBeenCalledTimes(1);
});
