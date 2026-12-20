import { HttpCatalogSource } from './data/HttpCatalogSource';
import { observeCatalogImports } from './application/importTelemetry';
import type { SubjectImporter } from '../library';
import type { Telemetry } from '../../core/contracts/telemetry';

export function createCatalogModule(input: {baseUrl:string; importer:SubjectImporter;telemetry?:Telemetry}) {
  return Object.freeze({source:new HttpCatalogSource(input.baseUrl),importer:observeCatalogImports(input.importer,input.telemetry)});
}
