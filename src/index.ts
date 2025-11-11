#!/usr/bin/env node
import * as fs from 'fs';
import * as path from 'path';
import { Command } from 'commander';
import { spawn } from 'child_process';
import Table from 'cli-table3';

interface CoverageMetrics {
	total: number;
	covered: number;
	skipped: number;
	pct: number;
}

interface CoverageEntry {
	file: string;
	statements: CoverageMetrics;
	branches: CoverageMetrics;
	functions: CoverageMetrics;
	lines: CoverageMetrics;
	uncoveredLines?: string;
}

interface CoverageSummary {
	[file: string]: {
		lines: CoverageMetrics;
		statements: CoverageMetrics;
		functions: CoverageMetrics;
		branches: CoverageMetrics;
	};
}

interface DetailedCoverage {
	[file: string]: {
		path: string;
		statementMap: { [key: string]: any };
		s: { [key: string]: number };
		branchMap?: { [key: string]: any };
		b?: { [key: string]: number[] };
	};
}

const program = new Command();

program
	.name('coverage-table')
	.description('Display Jest coverage as a formatted table')
	.version('1.0.0')
	.option(
		'-s, --sort <field>',
		'Sort by field (statements, branches, functions, lines)',
		'statements',
	)
	.option('-o, --order <order>', 'Sort order (asc, desc)', 'asc')
	.option(
		'-l, --lower <threshold>',
		'Filter files with coverage below this threshold',
		'0',
	)
	.option(
		'-u, --upper <threshold>',
		'Filter files with coverage above this threshold',
		'100',
	)
	.option(
		'-t, --filter-field <field>',
		'Coverage field to filter by (statements, branches, functions, lines)',
		'statements',
	)
	.option(
		'-p, --path <path>',
		'Use existing coverage from path (skips Jest run). Defaults to "coverage" if no path provided',
	)
	.option('--flat-sort', 'Sort all files globally, ignoring folder hierarchy')
	.parse(process.argv);

const options = program.opts();

const tempCoverageDir = path.resolve(process.cwd(), '.coverage-temp');

// Determine if we should generate coverage or use existing
const useExistingCoverage = options.path !== undefined;
const coverageDir = useExistingCoverage
	? typeof options.path === 'string' && options.path !== ''
		? options.path
		: 'coverage'
	: tempCoverageDir;

// Simple loading spinner
function showSpinner(message: string): () => void {
	const frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
	let i = 0;
	process.stdout.write('\n');

	const interval = setInterval(() => {
		process.stdout.write(`\r${frames[i]} ${message}`);
		i = (i + 1) % frames.length;
	}, 80);

	return () => {
		clearInterval(interval);
		process.stdout.write('\r\x1b[K'); // Clear the line
	};
}

// Function to generate coverage with spinner
function generateCoverage(): Promise<void> {
	return new Promise((resolve, reject) => {
		const stopSpinner = showSpinner('Running tests and generating coverage...');

		const jest = spawn(
			'jest',
			[
				'--coverage',
				'--coverageDirectory=' + tempCoverageDir,
				'--coverageReporters=json-summary',
				'--coverageReporters=json',
				'--silent',
				'--noStackTrace',
			],
			{
				cwd: process.cwd(),
				stdio: ['inherit', 'pipe', 'pipe'],
			},
		);

		// Suppress output
		jest.stdout.on('data', () => {});
		jest.stderr.on('data', () => {});

		jest.on('close', (code) => {
			stopSpinner();
			if (code !== 0) {
				console.error('Failed to generate coverage');
				reject(new Error('Jest failed'));
			} else {
				console.log('✓ Coverage generated successfully\n');
				resolve();
			}
		});

		jest.on('error', (err) => {
			stopSpinner();
			console.error('Failed to run Jest:', err);
			reject(err);
		});
	});
}

// Function to cleanup temp coverage
function cleanupCoverage() {
	if (fs.existsSync(tempCoverageDir)) {
		fs.rmSync(tempCoverageDir, { recursive: true, force: true });
	}
}

// Function to find Jest root directory
function findJestRoot(): string {
	let currentDir = process.cwd();

	// Look for package.json or jest.config.js/ts
	while (currentDir !== path.parse(currentDir).root) {
		const packageJson = path.join(currentDir, 'package.json');
		const jestConfig = path.join(currentDir, 'jest.config.js');
		const jestConfigTs = path.join(currentDir, 'jest.config.ts');

		if (
			fs.existsSync(packageJson) ||
			fs.existsSync(jestConfig) ||
			fs.existsSync(jestConfigTs)
		) {
			return currentDir;
		}

		currentDir = path.dirname(currentDir);
	}

	return process.cwd();
}

// Main execution
async function main() {
	try {
		// Generate coverage if not using existing
		if (!useExistingCoverage) {
			await generateCoverage();
		}

		// Determine coverage path
		const coveragePath = path.resolve(
			process.cwd(),
			coverageDir,
			'coverage-summary.json',
		);
		const detailedCoveragePath = path.resolve(
			process.cwd(),
			coverageDir,
			'coverage-final.json',
		);

		if (!fs.existsSync(coveragePath)) {
			console.error(`Error: Coverage file not found at ${coveragePath}`);
			if (!useExistingCoverage) cleanupCoverage();
			process.exit(1);
		}

		const rawData = fs.readFileSync(coveragePath, 'utf-8');
		const coverageSummary: CoverageSummary = JSON.parse(rawData);

		// Load detailed coverage for uncovered lines
		let detailedCoverage: DetailedCoverage = {};
		if (fs.existsSync(detailedCoveragePath)) {
			const detailedData = fs.readFileSync(detailedCoveragePath, 'utf-8');
			detailedCoverage = JSON.parse(detailedData);
		}

		// Get Jest root directory
		const rootDir = findJestRoot();

		// Function to extract uncovered lines from detailed coverage
		function getUncoveredLines(relativePath: string): string {
			// Find matching file in detailed coverage
			let fileKey: string | undefined;

			// Direct match on relative path
			fileKey = Object.keys(detailedCoverage).find((key) => {
				return key.endsWith(relativePath) || key === relativePath;
			});

			if (!fileKey) {
				return '';
			}

			const coverage = detailedCoverage[fileKey];
			const uncoveredLines = new Set<number>();

			// Get uncovered statement lines
			try {
				Object.entries(coverage?.statementMap || {}).forEach(
					([key, loc]: [string, any]) => {
						if (coverage?.s && coverage.s[key] === 0 && loc?.start?.line) {
							uncoveredLines.add(loc.start.line);
						}
					},
				);
			} catch (e) {
				// Ignore errors
			}

			if (uncoveredLines.size === 0) {
				return '';
			}

			// Sort and format
			const sortedLines = Array.from(uncoveredLines).sort((a, b) => a - b);

			// Group consecutive lines into ranges
			const ranges: string[] = [];
			let start = sortedLines[0];
			let end = sortedLines[0];

			for (let i = 1; i <= sortedLines.length; i++) {
				if (i < sortedLines.length && sortedLines[i] === (end ?? 0) + 1) {
					end = sortedLines[i];
				} else {
					if (start === end) {
						ranges.push(start?.toString() ?? '');
					} else if (end === (start ?? 0) + 1) {
						ranges.push(`${start},${end}`);
					} else {
						ranges.push(`${start}-${end}`);
					}
					if (i < sortedLines.length) {
						start = sortedLines[i];
						end = sortedLines[i];
					}
				}
			}

			return ranges.join(',');
		}

		// Function to extract uncovered branch lines from detailed coverage
		function getUncoveredBranchLines(relativePath: string): string {
			let fileKey: string | undefined;
			fileKey = Object.keys(detailedCoverage).find(key => {
				return key.endsWith(relativePath) || key === relativePath;
			});
			if (!fileKey) return '';
			const coverage = detailedCoverage[fileKey];
			const uncoveredBranchLines = new Set<number>();
			try {
				Object.entries(coverage?.branchMap || {}).forEach(([key, loc]: [string, any]) => {
					if (coverage?.b && Array.isArray(coverage.b[key])) {
						coverage.b[key].forEach((hit: number, idx: number) => {
							if (hit === 0 && loc?.locations?.[idx]?.start?.line) {
								uncoveredBranchLines.add(loc.locations[idx].start.line);
							}
						});
					}
				});
			} catch (e) {}
			if (uncoveredBranchLines.size === 0) return '';
			const sortedLines = Array.from(uncoveredBranchLines).sort((a, b) => a - b);
			// Group consecutive lines into ranges
			const ranges: string[] = [];
			let start = sortedLines[0];
			let end = sortedLines[0];
			for (let i = 1; i <= sortedLines.length; i++) {
				if (i < sortedLines.length && sortedLines[i] === (end ?? 0) + 1) {
					end = sortedLines[i];
				} else {
					if (start === end) {
						ranges.push(start?.toString() ?? "");
					} else if (end === (start ?? 0) + 1) {
						ranges.push(`${start},${end}`);
					} else {
						ranges.push(`${start}-${end}`);
					}
					if (i < sortedLines.length) {
						start = sortedLines[i];
						end = sortedLines[i];
					}
				}
			}
			return ranges.join(',');
		}

		// Convert to array and filter out 'total'
		const coverageArray: CoverageEntry[] = Object.entries(coverageSummary)
			.filter(([file]) => file !== 'total')
			.map(([file, metrics]) => {
				// Make path relative to root directory
				const absolutePath = path.isAbsolute(file)
					? file
					: path.resolve(rootDir, file);
				const relativePath = path.relative(rootDir, absolutePath);

				return {
					file: relativePath,
					statements: metrics.statements,
					branches: metrics.branches,
					functions: metrics.functions,
					lines: metrics.lines,
					uncoveredLines: getUncoveredLines(relativePath),
				};
			});

		// Apply threshold filters
		const lowerThreshold = parseFloat(options.lower);
		const upperThreshold = parseFloat(options.upper);
		const filterField = options.filterField as keyof Omit<
			CoverageEntry,
			'file' | 'uncoveredLines'
		>;

		const filtered = coverageArray.filter((entry) => {
			const pct = entry[filterField].pct;
			return pct >= lowerThreshold && pct <= upperThreshold;
		});

		// Calculate totals
		function calculateTotals(entries: CoverageEntry[]) {
			const totals = {
				statements: { total: 0, covered: 0 },
				branches: { total: 0, covered: 0 },
				functions: { total: 0, covered: 0 },
				lines: { total: 0, covered: 0 },
			};

			entries.forEach((entry) => {
				totals.statements.total += entry.statements.total;
				totals.statements.covered += entry.statements.covered;
				totals.branches.total += entry.branches.total;
				totals.branches.covered += entry.branches.covered;
				totals.functions.total += entry.functions.total;
				totals.functions.covered += entry.functions.covered;
				totals.lines.total += entry.lines.total;
				totals.lines.covered += entry.lines.covered;
			});

			return {
				statements:
					totals.statements.total > 0
						? (totals.statements.covered / totals.statements.total) * 100
						: 0,
				branches:
					totals.branches.total > 0
						? (totals.branches.covered / totals.branches.total) * 100
						: 0,
				functions:
					totals.functions.total > 0
						? (totals.functions.covered / totals.functions.total) * 100
						: 0,
				lines:
					totals.lines.total > 0
						? (totals.lines.covered / totals.lines.total) * 100
						: 0,
			};
		}

		// Build hierarchical structure from file paths
		interface FileNode {
			name: string;
			fullPath: string;
			children: Map<string, FileNode>;
			coverage?: CoverageEntry;
			isFile: boolean;
		}

		function buildTree(entries: CoverageEntry[]): FileNode {
			const root: FileNode = { name: '', fullPath: '', children: new Map(), isFile: false };

			entries.forEach((entry) => {
				const parts = entry.file.split(path.sep).filter((p) => p);
				let current = root;

				parts.forEach((part, index) => {
					if (!current.children.has(part)) {
						current.children.set(part, {
							name: part,
							fullPath: parts.slice(0, index + 1).join(path.sep),
							children: new Map(),
							isFile: index === parts.length - 1,
						});
					}
					current = current.children.get(part)!;
				});

				current.coverage = entry;
			});

			return root;
		}

		// Format as Jest-style table with hierarchical file names
		function formatTable(entries: CoverageEntry[]): string {
			const sortField = options.sort as keyof Omit<CoverageEntry, 'file' | 'uncoveredLines'>;
			const sortOrder = options.order.toLowerCase();
			const flatSort = options.flatSort;

			// Color codes
			const green = '\x1b[32m';
			const red = '\x1b[31m';
			const yellow = '\x1b[33m';
			const reset = '\x1b[0m';

			const getColor = (pct: number) => {
				if (pct >= 80) return green;
				if (pct >= 50) return yellow;
				return red;
			};

			const formatPct = (pct: number) => {
				const color = getColor(pct);
				return `${color}${pct.toFixed(2)}${reset}`;
			};

			const formatUncovered = (entry: CoverageEntry): string => {
				const stmtLines = entry.uncoveredLines || '';
				const branchLines = getUncoveredBranchLines(entry.file);
				let result = '';
				if (stmtLines) {
					result += `${red}${stmtLines}${reset}`;
				}
				if (branchLines) {
					if (result) result += ' ';
					result += `${yellow}${branchLines}${reset}`;
				}
				return result;
			};

			// Table setup
			// Dynamically calculate max file name and uncovered lines length
			const maxFileLength = Math.max(...entries.map(e => e.file.length), 40);
			const maxUncoveredLength = Math.max(...entries.map(e => e.uncoveredLines?.replace(/\x1b\[[0-9;]*m/g, '').length || 0), 30);
			const table = new Table({
				head: [
					'File',
					'% Stmts',
					'% Branch',
					'% Funcs',
					'% Lines',
					'Uncovered Line #s'
				],
				colWidths: [maxFileLength, 10, 10, 10, 10, maxUncoveredLength],
				wordWrap: true,
				style: { head: ['cyan'], border: ['grey'] }
			});

			let rows: Array<any> = [];

			if (flatSort) {
				// Global sort, ignore hierarchy
				const sortedEntries = [...entries].sort((a, b) => {
					const aPct =
						typeof a[sortField].pct === 'number'
							? a[sortField].pct
							: parseFloat(a[sortField].pct as any);
					const bPct =
						typeof b[sortField].pct === 'number'
							? b[sortField].pct
							: parseFloat(b[sortField].pct as any);
					return sortOrder === 'desc' ? bPct - aPct : aPct - bPct;
				});
				sortedEntries.forEach(entry => {
					rows.push([
						entry.file,
						formatPct(entry.statements.pct),
						formatPct(entry.branches.pct),
						formatPct(entry.functions.pct),
						formatPct(entry.lines.pct),
						formatUncovered(entry)
					]);
				});
			} else {
				// Hierarchical sort (existing logic)
				const tree = buildTree(entries);
				function traverse(node: FileNode, indent: number = 0) {
					if (node.coverage) {
						rows.push([
							' '.repeat(indent) + node.name,
							formatPct(node.coverage.statements.pct),
							formatPct(node.coverage.branches.pct),
							formatPct(node.coverage.functions.pct),
							formatPct(node.coverage.lines.pct),
							formatUncovered(node.coverage)
						]);
					} else if (node.name) {
						rows.push([
							' '.repeat(indent) + node.name,
							'', '', '', '', ''
						]);
					}
					const sorted = Array.from(node.children.values()).sort((a, b) => {
						if (a.isFile !== b.isFile) {
							return a.isFile ? 1 : -1;
						}
						if (a.isFile && b.isFile && a.coverage && b.coverage) {
							const aPct = typeof a.coverage[sortField].pct === 'number' ? a.coverage[sortField].pct : parseFloat(a.coverage[sortField].pct as any);
							const bPct = typeof b.coverage[sortField].pct === 'number' ? b.coverage[sortField].pct : parseFloat(b.coverage[sortField].pct as any);
							const diff = aPct - bPct;
							return sortOrder === 'desc' ? -diff : diff;
						}
						return a.name.localeCompare(b.name);
					});
					sorted.forEach(child => traverse(child, indent + (node.name ? 2 : 0)));
				}
				traverse(tree);
			}

			// Calculate and add total row
			const totals = calculateTotals(entries);
			const totalEntry: CoverageEntry = {
				file: 'All files',
				statements: { total: 0, covered: 0, skipped: 0, pct: totals.statements },
				branches: { total: 0, covered: 0, skipped: 0, pct: totals.branches },
				functions: { total: 0, covered: 0, skipped: 0, pct: totals.functions },
				lines: { total: 0, covered: 0, skipped: 0, pct: totals.lines },
			};
			rows.push([
				totalEntry.file,
				formatPct(totalEntry.statements.pct),
				formatPct(totalEntry.branches.pct),
				formatPct(totalEntry.functions.pct),
				formatPct(totalEntry.lines.pct),
				''
			]);

			table.push(...rows);
			return table.toString();
		}

		// Print the coverage table
		console.log(formatTable(filtered));

		// Cleanup temp coverage if generated
		if (!useExistingCoverage) {
			cleanupCoverage();
		}
	} catch (error) {
		console.error('Error:', error);
		if (!useExistingCoverage) {
			cleanupCoverage();
		}
		process.exit(1);
	}
}

main();
