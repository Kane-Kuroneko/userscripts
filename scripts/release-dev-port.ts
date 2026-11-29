export async function releaseDevPort(port: number) {
	if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error(`无效的开发端口：${port}`);
	if (process.platform !== 'win32' && await canListen(port)) return;
	const owners = await listenerPids(port);
	if (!owners.length) {
		if (await canListen(port)) return;
		throw new Error(`端口 ${port} 已被占用，未找到可见的监听进程`);
	}
	if (owners.some(pid => !Number.isSafeInteger(pid) || pid <= (process.platform === 'win32' ? 4 : 1) || pid === process.pid || pid === process.ppid)) {
		throw new Error(`端口 ${port} 属于受保护的进程：${owners.join(', ')}`);
	}
	for (const pid of owners) {
		console.log(`停止监听开发端口 ${port} 的进程 PID ${pid}`);
		try {
			process.kill(pid, 'SIGTERM');
		} catch (error) {
			if ((error as NodeJS.ErrnoException).code !== 'ESRCH') throw error;
		}
	}
	const deadline = Date.now() + 5000;
	do {
		if (!(await listenerPids(port)).length && await canListen(port)) return;
		await delay(100);
	} while (Date.now() < deadline);
	throw new Error(`等待端口 ${port} 释放超时，已取消启动`);
}

function canListen(port: number): Promise<boolean> {
	return new Promise((resolve, reject) => {
		const probe = createServer();
		probe.once('error', (error: NodeJS.ErrnoException) => {
			if (error.code === 'EADDRINUSE' || (process.platform === 'win32' && error.code === 'EACCES')) resolve(false);
			else reject(error);
		});
		probe.listen({ port, exclusive: true }, () => probe.close(() => resolve(true)));
	});
}

async function listenerPids(port: number): Promise<number[]> {
	const run = promisify(execFile);
	if (process.platform === 'win32') {
		const { stdout } = await run('netstat.exe', ['-ano'], { windowsHide: true, maxBuffer: 8 * 1024 * 1024 });
		const rows = stdout.split(/\r?\n/).map(line => line.trim().split(/\s+/));
		return [...new Set(rows.filter(([protocol, local, , state]) => protocol === 'TCP' && local.endsWith(`:${port}`) && state === 'LISTENING').map(row => Number(row[4])))];
	}
	try {
		const { stdout } = await run('lsof', ['-nP', '-t', '-a', `-iTCP:${port}`, '-sTCP:LISTEN']);
		return [...new Set(stdout.trim().split(/\s+/).filter(Boolean).map(Number))];
	} catch (error) {
		if ((error as ExecFileException).code === 1 && !(error as { stderr?: string }).stderr) return [];
		throw error;
	}
}

import { execFile, type ExecFileException } from 'node:child_process';
import { createServer } from 'node:net';
import { setTimeout as delay } from 'node:timers/promises';
import { promisify } from 'node:util';
