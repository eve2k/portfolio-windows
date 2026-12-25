import { manifest } from './manifest';
import { capture, run } from './runner';

Object.assign(window, { endingEBenchmark: { manifest, capture, run } });
